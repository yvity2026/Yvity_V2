import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { createAdminClient } from "@/lib/server";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/sender";
import { NextResponse } from "next/server";

const OTP_TTL_SECONDS = 5 * 60;
const DEVICE_TOKEN_TTL_DAYS = 30;
const PHONE_OTP_COOKIE = "yvity_phone_otp";
const PHONE_VERIFIED_COOKIE = "yvity_phone_verified";
const EMAIL_VERIFIED_COOKIE = "yvity_email_verified";
const DASHBOARD_REDIRECT_URL =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "/dashboard";

const getOtpSecret = () =>
  process.env.OTP_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  process.env.WHATSAPP_ACCESS_TOKEN ||
  process.env.EMAIL_PASS ||
  "yvity-local-otp-secret";

const normalizeIndianMobile = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const normalizeEmail = (email) =>
  String(email || "")
    .trim()
    .toLowerCase();
const formatIndianPhone = (phone) => `91${normalizeIndianMobile(phone)}`;
const normalizeDeviceToken = (token) =>
  String(token || "")
    .trim()
    .slice(0, 255);

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();
const generateEmailOtp = () => crypto.randomInt(100000, 1000000).toString();
const isActiveAccount = (user) =>
  !user?.account_status || user.account_status === "active";
const isDeactivatedAccount = (user) => user?.account_status === "deactivated";
const isDeletedAccount = (user) => user?.account_status === "deleted";
const isDeactivationExpired = (user) =>
  isDeactivatedAccount(user) &&
  Boolean(user.deactivated_until) &&
  new Date(user.deactivated_until).getTime() <= Date.now();
const isReusableRegistrationAccount = (user) =>
  isDeletedAccount(user) || isDeactivationExpired(user);
const blocksNewRegistration = (user) =>
  Boolean(user) && !isReusableRegistrationAccount(user);

const sign = (value) =>
  crypto.createHmac("sha256", getOtpSecret()).update(value).digest("base64url");

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(`${getOtpSecret()}:${otp}`).digest("hex");

const packCookie = (payload) => {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
};

const unpackCookie = (value) => {
  if (!value) return null;
  const [body, signature] = value.split(".");
  if (!body || !signature || sign(body) !== signature) return null;

  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
};

const setAuthCookie = (response, name, payload, maxAge = OTP_TTL_SECONDS) => {
  response.cookies.set(name, packCookie(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
};
const loginAuthCookie = (response, name, domain, payload, maxAge = OTP_TTL_SECONDS) => {
  response.cookies.set(name, JSON.stringify(payload), {
    httpOnly: true,
    sameSite: "none",
    domain: domain,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
};

const clearAuthCookie = (response, name) => {
  response.cookies.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
};

const readVerifiedCookie = (request, cookieName, identifier) => {
  const payload = unpackCookie(request.cookies.get(cookieName)?.value);

  if (!payload || payload.identifier !== identifier) return false;
  if (!payload.expiresAt || Date.now() > payload.expiresAt) return false;

  return true;
};

async function sendEmailOtp(email, otp) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    typeof process.env.SMTP_SECURE === "string"
      ? process.env.SMTP_SECURE === "true"
      : port === 465;

  if (!user || !pass) {
    throw new Error("EMAIL_USER and EMAIL_PASS are required");
  }
  const html = `
    <div style="margin:0;padding:32px;background:#f4f7f6;font-family:Arial,sans-serif;color:#143434;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e4ebe9;">
        <div style="background:#0f4f4f;padding:28px 32px;color:#ffffff;">
          <div style="font-size:13px;letter-spacing:1.2px;text-transform:uppercase;opacity:.8;">YVITY</div>
          <h1 style="margin:12px 0 0;font-size:28px;line-height:1.2;">Your email verification code</h1>
        </div>
        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3d5555;">
            Use the code below to verify your email address and continue your registration.
          </p>
          <div style="margin:24px 0;padding:20px;border-radius:16px;background:#f8fbfa;border:1px solid #dce9e6;text-align:center;">
            <div style="font-size:12px;color:#6b7d7c;letter-spacing:1px;text-transform:uppercase;margin-bottom:10px;">Verification code</div>
            <div style="font-size:34px;font-weight:700;letter-spacing:10px;color:#0f4f4f;">${otp}</div>
          </div>
          <div style="margin:20px 0 0;padding:16px 18px;border-left:4px solid #f59e0b;background:#fff8eb;border-radius:12px;">
            <p style="margin:0;font-size:14px;line-height:1.6;color:#6b5632;">
              This code expires in 5 minutes. For your security, do not share it with anyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  `.trim();
  const text = `${otp} is your YVITY verification code. It expires in 5 minutes. Do not share this code.`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from: `Team YVITY <${user}>`,
    to: email,
    subject: "Your YVITY verification code",
    text,
    html,
  });
}

async function findUserByMobile(mobile) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select(
      "id, mobile, email, device_tokens, account_status, deactivated_until, created_at",
    )
    .eq("mobile", mobile)
    .order("account_status", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

async function findUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, mobile, email, account_status, deactivated_until, created_at")
    .eq("email", normalizedEmail)
    .order("account_status", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

async function reactivateUserByMobile(mobile) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .update({
      account_status: "active",
      is_active: true,
      deactivated_until: null,
      account_status_updated_at: new Date().toISOString(),
      account_status_reason: null,
    })
    .eq("mobile", mobile)
    .eq("account_status", "deactivated")
    .select("id, device_tokens, account_status, deactivated_until")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

const buildReleasedPhone = (userId) => {
  const hex = String(userId || "").replace(/-/g, "").slice(0, 12) || "0";
  const numeric = (BigInt(`0x${hex}`) % 10000000000n)
    .toString()
    .padStart(10, "0");

  return `+1${numeric}`;
};

async function releaseReusableUserAuthIdentity(user) {
  if (!user?.id || !isReusableRegistrationAccount(user)) return;

  const supabase = createAdminClient();
  const releasedEmail = `${user.account_status || "released"}-${user.id}@yvity.invalid`;

  const { error: authError } = await supabase.auth.admin.updateUserById(
    user.id,
    {
      phone: buildReleasedPhone(user.id),
      email: releasedEmail,
      phone_confirm: true,
      email_confirm: true,
    },
  );

  if (authError) throw new Error(authError.message);

  const { error: userError } = await supabase
    .from("users")
    .update({
      original_mobile: user.mobile || null,
      original_email: user.email || null,
      account_status_updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (userError) throw new Error(userError.message);
}

async function replaceOtpRecord({ identifier, purpose, otp, expiresAt }) {
  const supabase = createAdminClient();
  const normalizedIdentifier = String(identifier || "").trim();

  if (!normalizedIdentifier || !purpose || !otp) {
    throw new Error("Missing OTP details");
  }

  const { error: deleteError } = await supabase
    .from("otp_verifications")
    .delete()
    .eq("identifier", normalizedIdentifier)
    .eq("purpose", purpose);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  const { error: insertError } = await supabase
    .from("otp_verifications")
    .insert({
      identifier: normalizedIdentifier,
      otp_hash: hashOtp(otp),
      purpose,
      expires_at: new Date(expiresAt).toISOString(),
      attempts: 0,
    });

  if (insertError) {
    throw new Error(insertError.message);
  }
}

async function consumeOtpRecord({ identifier, purpose, token }) {
  const supabase = createAdminClient();
  const normalizedIdentifier = String(identifier || "").trim();
  const hashedToken = hashOtp(token);

  if (!normalizedIdentifier || !purpose || !token) {
    return { ok: false, reason: "missing_details" };
  }

  const { data: otpRecord, error: selectError } = await supabase
    .from("otp_verifications")
    .select("id, otp_hash, expires_at, attempts, created_at")
    .eq("identifier", normalizedIdentifier)
    .eq("purpose", purpose)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (selectError) {
    throw new Error(selectError.message);
  }

  if (!otpRecord) {
    return { ok: false, reason: "not_found" };
  }

  const isExpired =
    !otpRecord.expires_at ||
    new Date(otpRecord.expires_at).getTime() <= Date.now();

  if (isExpired || Number(otpRecord.attempts || 0) >= 5) {
    await supabase.from("otp_verifications").delete().eq("id", otpRecord.id);
    return { ok: false, reason: isExpired ? "expired" : "attempts_exceeded" };
  }

  if (otpRecord.otp_hash !== hashedToken) {
    const nextAttempts = Number(otpRecord.attempts || 0) + 1;
    const { error: updateError } = await supabase
      .from("otp_verifications")
      .update({ attempts: nextAttempts })
      .eq("id", otpRecord.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return { ok: false, reason: "invalid_token" };
  }

  const { error: deleteError } = await supabase
    .from("otp_verifications")
    .delete()
    .eq("id", otpRecord.id);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  return { ok: true };
}

const toValidDeviceTokenArray = (value) => {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      typeof entry.token === "string" &&
      entry.token.trim(),
  );
};

const buildDeviceTokenEntry = (token, request, existingEntry = null) => {
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + DEVICE_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  const userAgent = request.headers.get("user-agent") || null;

  return {
    token,
    platform: "web",
    source: "browser_local",
    user_agent: userAgent,
    created_at: existingEntry?.created_at || now.toISOString(),
    last_seen_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  };
};

async function saveDeviceTokenForUser({
  supabase,
  userId,
  deviceToken,
  request,
}) {
  const normalizedToken = normalizeDeviceToken(deviceToken);

  if (!userId || !normalizedToken) return;

  const { data: otherUsers, error: otherUsersError } = await supabase
    .from("users")
    .select("id, device_tokens")
    .neq("id", userId);

  if (otherUsersError) {
    throw new Error(otherUsersError.message);
  }

  for (const otherUser of otherUsers || []) {
    const otherTokens = toValidDeviceTokenArray(otherUser.device_tokens);
    const filteredTokens = otherTokens.filter(
      (entry) => entry.token !== normalizedToken,
    );

    if (filteredTokens.length === otherTokens.length) {
      continue;
    }

    const { error: cleanupError } = await supabase
      .from("users")
      .update({ device_tokens: filteredTokens })
      .eq("id", otherUser.id);

    if (cleanupError) {
      throw new Error(cleanupError.message);
    }
  }

  const { data, error: selectError } = await supabase
    .from("users")
    .select("device_tokens")
    .eq("id", userId)
    .maybeSingle();

  if (selectError) {
    throw new Error(selectError.message);
  }

  const existingTokens = toValidDeviceTokenArray(data?.device_tokens);
  const existingEntry =
    existingTokens.find((entry) => entry.token === normalizedToken) || null;

  const mergedTokens = [
    buildDeviceTokenEntry(normalizedToken, request, existingEntry),
  ];

  const { error: updateError } = await supabase
    .from("users")
    .update({ device_tokens: mergedTokens })
    .eq("id", userId);

  if (updateError) {
    throw new Error(updateError.message);
  }
}

async function findUserDebugByMobile(mobile) {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("users")
      .select("id,name,profession,city,account_status,deactivated_until,created_at")
      .eq("mobile", mobile)
      .order("account_status", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

const logPhoneOtpDebug = ({ phone, mobile, otp, expiresAt, user }) => {
  console.log(
    `[OTP] Stored OTP for ${phone} (Cookie identifier: ${mobile}), expires: ${new Date(
      expiresAt,
    ).toISOString()}`,
  );
  console.log("===========================================");
  console.log(`[AUTH] OTP for ${phone}: ${otp}`);
  console.log(
    `[AUTH] User: ${
      user
        ? `${user.name || "Unknown"} (${user.profession || "user"})`
        : "New user"
    }`,
  );
  console.log("===========================================");
};

export async function checkRegistrationAvailabilityHandler(request) {
  try {
    const { phone, email } = await request.json();
    const mobile = normalizeIndianMobile(phone);
    const normalizedEmail = normalizeEmail(email);

    const shouldCheckPhone = /^[6-9]\d{9}$/.test(mobile);
    const shouldCheckEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!shouldCheckPhone && !shouldCheckEmail) {
      return NextResponse.json(
        { error: "Enter a valid phone number or email address" },
        { status: 400 },
      );
    }

    const [phoneUser, emailUser] = await Promise.all([
      shouldCheckPhone ? findUserByMobile(mobile) : Promise.resolve(null),
      shouldCheckEmail
        ? findUserByEmail(normalizedEmail)
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      success: true,
      phoneExists: blocksNewRegistration(phoneUser),
      emailExists: blocksNewRegistration(emailUser),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to check registration availability" },
      { status: 500 },
    );
  }
}

export async function sendOtpHandler(request) {
  try {
    const { phone, flow = "login", reactivate = false } = await request.json();

    console.log("[AUTH][SEND OTP] Incoming request:", { phone });

    if (!phone || typeof phone !== "string") {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const mobile = normalizeIndianMobile(phone);

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit phone number" },
        { status: 400 },
      );
    }

    let user = await findUserByMobile(mobile);
    if (flow === "login" && !user) {
      return NextResponse.json(
        {
          error: "No account found with this mobile number",
          redirectToRegister: true,
        },
        { status: 404 },
      );
    }

    if (flow === "login" && isDeletedAccount(user)) {
      return NextResponse.json(
        {
          error: "No account found with this mobile number",
          redirectToRegister: true,
          accountDeleted: true,
        },
        { status: 404 },
      );
    }

    if (flow === "login" && isDeactivatedAccount(user)) {
      if (isDeactivationExpired(user)) {
        return NextResponse.json(
          {
            error: "No account found with this mobile number",
            redirectToRegister: true,
            accountExpired: true,
          },
          { status: 410 },
        );
      }

      if (!reactivate) {
        return NextResponse.json(
          {
            error: "This account is deactivated. Reactivate to continue.",
            accountDeactivated: true,
            canReactivate: true,
            deactivatedUntil: user.deactivated_until,
          },
          { status: 403 },
        );
      }

      user = await reactivateUserByMobile(mobile);
    }

    if (flow === "register" && blocksNewRegistration(user)) {
      return NextResponse.json(
        { error: "Phone number already exists" },
        { status: 409 },
      );
    }

    const otp = generateOtp();
    const expiresAt = Date.now() + OTP_TTL_SECONDS * 1000;
    const normalizedPhone = `+${formatIndianPhone(mobile)}`;
    const purpose = flow === "register" ? "signup" : "login";

    await replaceOtpRecord({ identifier: mobile, purpose, otp, expiresAt });

    await sendWhatsAppTemplate({
      to: normalizedPhone,
      templateKey: "LOGIN_OTP",
      data: { otp },
    });

    const response = NextResponse.json({ success: true, message: "OTP sent" });
    const debugUser = await findUserDebugByMobile(mobile);
    logPhoneOtpDebug({
      phone: normalizedPhone,
      mobile,
      otp,
      expiresAt,
      user: debugUser || user,
    });

    return response;
  } catch (error) {
    console.error("[AUTH][SEND OTP][ERROR]", error);

    return NextResponse.json(
      { error: error.message || "Unable to send OTP right now" },
      { status: 500 },
    );
  }
}

export async function verifyOtpHandler(request) {
  try {
    const { phone, token, deviceToken, flow = "login" } = await request.json();

    const mobile = normalizeIndianMobile(phone);

    console.info("[auth:verify-otp] request", {
      mobile,
      tokenLength: String(token || "").length,
      validMobile: /^[6-9]\d{9}$/.test(mobile),
    });

    if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{6}$/.test(String(token || ""))) {
      return NextResponse.json(
        { error: "Enter a valid phone number and 6-digit OTP" },
        { status: 400 },
      );
    }

    const purpose = flow === "register" ? "signup" : "login";
    const otpResult = await consumeOtpRecord({
      identifier: mobile,
      purpose,
      token,
    });

    if (!otpResult.ok) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 400 },
      );
    }

    const userRow = await findUserByMobile(mobile);
    const isRegisteringReusableUser =
      flow === "register" && isReusableRegistrationAccount(userRow);
    const isNewRegisteringUser =
      flow === "register" && (!userRow || isRegisteringReusableUser);

    if (flow === "login" && isDeletedAccount(userRow)) {
      return NextResponse.json(
        {
          error: "No account found with this mobile number",
          redirectToRegister: true,
          accountDeleted: true,
        },
        { status: 404 },
      );
    }

    if (flow === "login" && !isActiveAccount(userRow)) {
      return NextResponse.json(
        { error: "This account is not active. Please reactivate it first." },
        { status: 403 },
      );
    }

    if (flow === "register" && blocksNewRegistration(userRow)) {
      return NextResponse.json(
        { error: "Phone number already exists" },
        { status: 409 },
      );
    }

    if (
      userRow?.id &&
      normalizeDeviceToken(deviceToken) &&
      !isRegisteringReusableUser
    ) {
      const supabase = createAdminClient();
      await saveDeviceTokenForUser({
        supabase,
        userId: userRow.id,
        deviceToken,
        request,
      });
    }

    const response = NextResponse.json({
      success: true,
      userId: userRow?.id || null,
      isNewUser: isNewRegisteringUser,
      redirectUrl: flow === "login" && userRow ? DASHBOARD_REDIRECT_URL : null,
    });

    if (userRow?.id && userRow.device_tokens) {
      const sessionPayload = {
        token: normalizeDeviceToken(deviceToken) || null,
        userId: userRow?.id
      };

      console.log(sessionPayload);
      console.log(userRow)

      loginAuthCookie(
        response,
        "security_token",
        sessionPayload,
        60 * 60 * 24 * 30, // 30 days
      );
      
    }

    if (flow === "register") {
      setAuthCookie(
        response,
        PHONE_VERIFIED_COOKIE,
        {
          identifier: mobile,
          expiresAt: Date.now() + 30 * 60 * 1000,
        },
        30 * 60,
      );
    }

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to verify OTP right now" },
      { status: 500 },
    );
  }
}

export async function sendEmailOtpHandler(request) {
  try {
    const { email, flow = "register" } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 },
      );
    }

    if (flow === "register") {
      const existingEmailUser = await findUserByEmail(normalizedEmail);

      if (blocksNewRegistration(existingEmailUser)) {
        return NextResponse.json(
          { error: "Email address already exists" },
          { status: 409 },
        );
      }
    }

    const otp = generateEmailOtp();
    const expiresAt = Date.now() + OTP_TTL_SECONDS * 1000;
    await replaceOtpRecord({
      identifier: normalizedEmail,
      purpose: "verify_email",
      otp,
      expiresAt,
    });
    await sendEmailOtp(normalizedEmail, otp);

    return NextResponse.json({ success: true, message: "OTP sent" });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to send email OTP right now" },
      { status: 500 },
    );
  }
}

export async function verifyEmailOtpHandler(request) {
  try {
    const { email, token } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      !/^\d{6}$/.test(String(token || ""))
    ) {
      return NextResponse.json(
        { error: "Enter a valid email and 6-digit OTP" },
        { status: 400 },
      );
    }

    const otpResult = await consumeOtpRecord({
      identifier: normalizedEmail,
      purpose: "verify_email",
      token,
    });

    if (!otpResult.ok) {
      return NextResponse.json(
        { error: "Invalid or expired email OTP" },
        { status: 400 },
      );
    }

    const response = NextResponse.json({ success: true });
    setAuthCookie(
      response,
      EMAIL_VERIFIED_COOKIE,
      {
        identifier: normalizedEmail,
        expiresAt: Date.now() + 30 * 60 * 1000,
      },
      30 * 60,
    );

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to verify email OTP right now" },
      { status: 500 },
    );
  }
}

export async function registerHandler(request) {
  try {
    const {
      fullName,
      phone,
      dob,
      gender,
      email,
      city,
      profession,
      selfieUrl,
      deviceToken,
    } = await request.json();
    const mobile = normalizeIndianMobile(phone);
    const normalizedEmail = normalizeEmail(email);

    if (!fullName || !/^[6-9]\d{9}$/.test(mobile) || !normalizedEmail) {
      return NextResponse.json(
        { error: "Missing required registration details" },
        { status: 400 },
      );
    }

    if (!readVerifiedCookie(request, PHONE_VERIFIED_COOKIE, mobile)) {
      return NextResponse.json(
        { error: "Please verify your phone OTP before registration" },
        { status: 401 },
      );
    }

    if (!readVerifiedCookie(request, EMAIL_VERIFIED_COOKIE, normalizedEmail)) {
      return NextResponse.json(
        { error: "Please verify your email OTP before registration" },
        { status: 401 },
      );
    }

    const supabase = createAdminClient();
    const existingUser = await findUserByMobile(mobile);
    let userId = null;
    const existingEmailUser = await findUserByEmail(normalizedEmail);

    if (blocksNewRegistration(existingUser)) {
      return NextResponse.json(
        { error: "Phone number already exists" },
        { status: 409 },
      );
    }

    if (blocksNewRegistration(existingEmailUser)) {
      return NextResponse.json(
        { error: "Email address already exists" },
        { status: 409 },
      );
    }

    const reusableUsersToRelease = [existingUser, existingEmailUser].filter(
      (user, index, users) =>
        user?.id &&
        isReusableRegistrationAccount(user) &&
        users.findIndex((entry) => entry?.id === user.id) === index,
    );

    for (const reusableUser of reusableUsersToRelease) {
      await releaseReusableUserAuthIdentity(reusableUser);
    }

    if (!userId) {
      const { data, error } = await supabase.auth.admin.createUser({
        phone: `+${formatIndianPhone(mobile)}`,
        email: normalizedEmail,
        phone_confirm: true,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      userId = data.user.id;
    }

    const { error } = await supabase.from("users").upsert(
      {
        id: userId,
        mobile,
        name: fullName,
        dob,
        gender,
        email: normalizedEmail,
        city,
        profession,
        selfie_url: selfieUrl,
        mobile_verified: true,
        email_verified: true,
        account_status: "active",
        is_active: true,
        deactivated_until: null,
        account_status_updated_at: new Date().toISOString(),
        account_status_reason: null,
      },
      { onConflict: "id" },
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (normalizeDeviceToken(deviceToken)) {
      await saveDeviceTokenForUser({
        supabase,
        userId,
        deviceToken,
        request,
      });
    }

    const response = NextResponse.json({
      success: true,
      userId,
      redirectUrl: DASHBOARD_REDIRECT_URL,
    });

    clearAuthCookie(response, PHONE_VERIFIED_COOKIE);
    clearAuthCookie(response, EMAIL_VERIFIED_COOKIE);

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to complete registration right now" },
      { status: 500 },
    );
  }
}
