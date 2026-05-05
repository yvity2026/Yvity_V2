import { NextResponse } from "next/server";

import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/supabase/server";
import { sendWhatsAppTestimonialRequest } from "@/lib/whatsapp/triggers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_PERSONAL_MESSAGE =
  "Your feedback means a lot to us and would really help.";

function normalizeIndianMobile(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function resolveBaseUrl(request) {
  const envBaseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    process.env.SITE_URL;

  if (envBaseUrl) {
    return envBaseUrl.replace(/\/+$/, "");
  }

  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = forwardedHost || request.headers.get("host");

  if (!host) {
    return "";
  }

  const protocol =
    forwardedProto || (host.includes("localhost") ? "http" : "https");

  return `${protocol}://${host}`;
}

async function findUserByMobile(supabase, mobile) {
  const { data, error } = await supabase
    .from("users")
    .select("id, name, mobile")
    .eq("mobile", mobile)
    .eq("account_status", "active")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function GET(request) {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const mobile = normalizeIndianMobile(
      request.nextUrl.searchParams.get("mobile")
    );

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Enter valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const client = await findUserByMobile(supabase, mobile);

    if (!client?.id) {
      return NextResponse.json(
        { error: "No user found with this mobile number" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: client.id,
        name: client.name || "",
        mobile: client.mobile || mobile,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to find client" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const mobile = normalizeIndianMobile(body?.mobile);
    const personalMessage = String(body?.message || "").trim();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Enter valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const client = await findUserByMobile(supabase, mobile);

    if (!client?.id || !String(client.name || "").trim()) {
      return NextResponse.json(
        { error: "No active user found with this mobile number" },
        { status: 404 }
      );
    }

    const { data: advisorProfile, error: profileError } = await supabase
      .from("advisor_profiles")
      .select("profile_slug")
      .eq("advisor_id", advisor.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    const profileSlug = String(advisorProfile?.profile_slug || "").trim();

    if (!profileSlug) {
      return NextResponse.json(
        {
          error:
            "Set up your public profile link before requesting testimonials.",
        },
        { status: 400 }
      );
    }

    const profileLink = `${resolveBaseUrl(request)}/${profileSlug}`;

    await sendWhatsAppTestimonialRequest(mobile, {
      client_name: client.name.trim(),
      personal_message: personalMessage || DEFAULT_PERSONAL_MESSAGE,
      profile_link: profileLink,
    });

    return NextResponse.json({
      success: true,
      message: "Testimonial request sent successfully",
    });
  } catch (error) {
    console.error("[TESTIMONIAL_REQUEST][ERROR]", error);

    return NextResponse.json(
      { error: error.message || "Failed to send testimonial request" },
      { status: 500 }
    );
  }
}
