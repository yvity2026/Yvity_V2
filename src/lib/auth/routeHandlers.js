import crypto from "node:crypto";
import tls from "node:tls";
import { createAdminClient } from "@/lib/server";
import { sendWhatsAppTemplate } from "@/lib/whatsapp/sender";
import { NextResponse } from "next/server";

const OTP_TTL_SECONDS = 5 * 60;
const DEVICE_TOKEN_TTL_DAYS = 30;
const PHONE_OTP_COOKIE = "yvity_phone_otp";
const PHONE_VERIFIED_COOKIE = "yvity_phone_verified";
const EMAIL_OTP_COOKIE = "yvity_email_otp";
const EMAIL_VERIFIED_COOKIE = "yvity_email_verified";

const getDashboardUrl = () => process.env.DASHBOARD_URL || "/";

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

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const formatIndianPhone = (phone) => `91${normalizeIndianMobile(phone)}`;
const normalizeDeviceToken = (token) => String(token || "").trim().slice(0, 255);

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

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

const clearAuthCookie = (response, name) => {
  response.cookies.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
};

const readValidOtpCookie = (request, cookieName, identifier, token) => {
  const payload = unpackCookie(request.cookies.get(cookieName)?.value);

  if (!payload || payload.identifier !== identifier) return null;
  if (!payload.expiresAt || Date.now() > payload.expiresAt) return null;
  if (payload.otpHash !== hashOtp(token)) return null;

  return payload;
};

const readVerifiedCookie = (request, cookieName, identifier) => {
  const payload = unpackCookie(request.cookies.get(cookieName)?.value);

  if (!payload || payload.identifier !== identifier) return false;
  if (!payload.expiresAt || Date.now() > payload.expiresAt) return false;

  return true;
};

const readSmtpResponse = (socket) =>
  new Promise((resolve, reject) => {
    let buffer = "";

    const onData = (chunk) => {
      buffer += chunk.toString();
      const lines = buffer.trimEnd().split(/\r?\n/);
      const lastLine = lines[lines.length - 1] || "";

      if (/^\d{3} /.test(lastLine)) {
        socket.off("data", onData);
        resolve(buffer);
      }
    };

    socket.on("data", onData);
    socket.once("error", reject);
  });

const sendSmtpCommand = async (socket, command, expectedCode) => {
  if (command) socket.write(`${command}\r\n`);
  const response = await readSmtpResponse(socket);

  if (!response.startsWith(String(expectedCode))) {
    throw new Error(`SMTP error: ${response.trim()}`);
  }
};

async function sendEmailOtp(email, otp) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);

  if (!user || !pass) {
    throw new Error("EMAIL_USER and EMAIL_PASS are required");
  }

  const socket = tls.connect({
    host,
    port,
    servername: host,
  });

  await new Promise((resolve, reject) => {
    socket.once("secureConnect", resolve);
    socket.once("error", reject);
  });

  await sendSmtpCommand(socket, null, 220);
  await sendSmtpCommand(socket, `EHLO ${host}`, 250);
  await sendSmtpCommand(socket, "AUTH LOGIN", 334);
  await sendSmtpCommand(socket, Buffer.from(user).toString("base64"), 334);
  await sendSmtpCommand(socket, Buffer.from(pass).toString("base64"), 235);
  await sendSmtpCommand(socket, `MAIL FROM:<${user}>`, 250);
  await sendSmtpCommand(socket, `RCPT TO:<${email}>`, 250);
  await sendSmtpCommand(socket, "DATA", 354);

  const message = [
    `From: Team YVITY <${user}>`,
    `To: ${email}`,
    "Subject: Your YVITY verification code",
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    `${otp} is your verification code. For your security, do not share this code.`,
    "",
    "- Team YVITY",
    ".",
    "",
  ].join("\r\n");

  await sendSmtpCommand(socket, message, 250);
  socket.write("QUIT\r\n");
  socket.end();
}

async function findUserByMobile(mobile) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("id")
    .eq("mobile", mobile)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}

const toValidDeviceTokenArray = (value) => {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      typeof entry.token === "string" &&
      entry.token.trim()
  );
};

const buildDeviceTokenEntry = (token, request, existingEntry = null) => {
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + DEVICE_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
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

async function saveDeviceTokenForUser({ supabase, userId, deviceToken, request }) {
  const normalizedToken = normalizeDeviceToken(deviceToken);

  if (!userId || !normalizedToken) return;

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
    ...existingTokens.filter((entry) => entry.token !== normalizedToken),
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
      .select("id,name,profession,city")
      .eq("mobile", mobile)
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
      expiresAt
    ).toISOString()}`
  );
  console.log("===========================================");
  console.log(`[AUTH] OTP for ${phone}: ${otp}`);
  console.log(
    `[AUTH] User: ${
      user ? `${user.name || "Unknown"} (${user.profession || "user"})` : "New user"
    }`
  );
  console.log("===========================================");
};

export async function sendOtpHandler(request) {
  try {
    const { phone } = await request.json();

    console.log("[AUTH][SEND OTP] Incoming request:", { phone });

    if (!phone || typeof phone !== "string") {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    const mobile = normalizeIndianMobile(phone);

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit phone number" },
        { status: 400 }
      );
    }

    const otp = generateOtp();
    const expiresAt = Date.now() + OTP_TTL_SECONDS * 1000;
    const user = await findUserDebugByMobile(mobile);
    const normalizedPhone = `+${formatIndianPhone(mobile)}`;

    await sendWhatsAppTemplate({
      to: normalizedPhone,
      templateKey: "LOGIN_OTP",
      data: { otp },
    });

    const response = NextResponse.json({ success: true, message: "OTP sent" });
    setAuthCookie(response, PHONE_OTP_COOKIE, {
      identifier: mobile,
      otpHash: hashOtp(otp),
      expiresAt,
    });
    logPhoneOtpDebug({ phone: normalizedPhone, mobile, otp, expiresAt, user });

    return response;
  } catch (error) {
    console.error("[AUTH][SEND OTP][ERROR]", error);

    return NextResponse.json(
      { error: error.message || "Unable to send OTP right now" },
      { status: 500 }
    );
  }
}

export async function verifyOtpHandler(request) {
  try {
    const { phone, token, deviceToken } = await request.json();
    const mobile = normalizeIndianMobile(phone);

    console.info("[auth:verify-otp] request", {
      mobile,
      tokenLength: String(token || "").length,
      validMobile: /^[6-9]\d{9}$/.test(mobile),
    });

    if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{6}$/.test(String(token || ""))) {
      return NextResponse.json(
        { error: "Enter a valid phone number and 6-digit OTP" },
        { status: 400 }
      );
    }

    const payload = readValidOtpCookie(
      request,
      PHONE_OTP_COOKIE,
      mobile,
      token
    );

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    const userRow = await findUserByMobile(mobile);

    if (userRow?.id && normalizeDeviceToken(deviceToken)) {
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
      isNewUser: !userRow,
      redirectUrl: userRow ? getDashboardUrl() : null,
    });

    clearAuthCookie(response, PHONE_OTP_COOKIE);
    setAuthCookie(
      response,
      PHONE_VERIFIED_COOKIE,
      {
        identifier: mobile,
        expiresAt: Date.now() + 30 * 60 * 1000,
      },
      30 * 60
    );

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to verify OTP right now" },
      { status: 500 }
    );
  }
}

export async function sendEmailOtpHandler(request) {
  try {
    const { email } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 }
      );
    }

    const otp = generateOtp().slice(0, 4);
    await sendEmailOtp(normalizedEmail, otp);

    const response = NextResponse.json({ success: true, message: "OTP sent" });
    setAuthCookie(response, EMAIL_OTP_COOKIE, {
      identifier: normalizedEmail,
      otpHash: hashOtp(otp),
      expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to send email OTP right now" },
      { status: 500 }
    );
  }
}

export async function verifyEmailOtpHandler(request) {
  try {
    const { email, token } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      !/^\d{4}$/.test(String(token || ""))
    ) {
      return NextResponse.json(
        { error: "Enter a valid email and 4-digit OTP" },
        { status: 400 }
      );
    }

    const payload = readValidOtpCookie(
      request,
      EMAIL_OTP_COOKIE,
      normalizedEmail,
      token
    );

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired email OTP" },
        { status: 400 }
      );
    }

    const response = NextResponse.json({ success: true });
    clearAuthCookie(response, EMAIL_OTP_COOKIE);
    setAuthCookie(
      response,
      EMAIL_VERIFIED_COOKIE,
      {
        identifier: normalizedEmail,
        expiresAt: Date.now() + 30 * 60 * 1000,
      },
      30 * 60
    );

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to verify email OTP right now" },
      { status: 500 }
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
        { status: 400 }
      );
    }

    if (!readVerifiedCookie(request, PHONE_VERIFIED_COOKIE, mobile)) {
      return NextResponse.json(
        { error: "Please verify your phone OTP before registration" },
        { status: 401 }
      );
    }

    if (!readVerifiedCookie(request, EMAIL_VERIFIED_COOKIE, normalizedEmail)) {
      return NextResponse.json(
        { error: "Please verify your email OTP before registration" },
        { status: 401 }
      );
    }

    const supabase = createAdminClient();
    const existingUser = await findUserByMobile(mobile);
    let userId = existingUser?.id;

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
      },
      { onConflict: "id" }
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
      redirectUrl: getDashboardUrl(),
    });

    clearAuthCookie(response, PHONE_VERIFIED_COOKIE);
    clearAuthCookie(response, EMAIL_VERIFIED_COOKIE);

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to complete registration right now" },
      { status: 500 }
    );
  }
}
