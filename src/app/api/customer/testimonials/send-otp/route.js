import { sendWhatsAppTemplate } from "@/lib/whatsapp/sender";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// =========================================================
// CONFIG
// =========================================================

const OTP_TTL_MINUTES = 10;

// =========================================================
// HELPERS
// =========================================================

function generateOtp() {
  return Math.floor(
    100000 + Math.random() * 900000
  ).toString();
}

function normalizeIndianMobile(phone) {
  return phone.replace(/\D/g, "").slice(-10);
}

function formatIndianPhone(mobile) {
  return `91${mobile}`;
}

// =========================================================
// POST
// =========================================================

export async function POST(request) {
  try {
    const supabase = createAdminClient();

    const body = await request.json();

    const {
      phone,
      advisor_id,
      testimonial_type,
    } = body;

    console.log("[TESTIMONIAL][SEND OTP]", {
      phone,
      advisor_id,
      testimonial_type,
    });

    // =====================================================
    // VALIDATIONS
    // =====================================================

    if (
      !phone ||
      !advisor_id ||
      !testimonial_type
    ) {
      return NextResponse.json(
        {
          error:
            "Phone, advisor_id and testimonial_type are required",
        },
        {
          status: 400,
        }
      );
    }

    const mobile =
      normalizeIndianMobile(phone);

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        {
          error:
            "Enter valid 10 digit mobile number",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================================
    // CHECK ADVISOR
    // =====================================================

    const {
      data: advisor,
      error: advisorError,
    } = await supabase
      .from("users")
      .select("id, mobile")
      .eq("id", advisor_id)
      .single();

    if (advisorError || !advisor) {
      return NextResponse.json(
        {
          error: "Advisor not found",
        },
        {
          status: 404,
        }
      );
    }

    // =====================================================
    // PREVENT SELF TESTIMONIAL
    // =====================================================

    const advisorMobile =
      normalizeIndianMobile(
        advisor.mobile || ""
      );

    if (advisorMobile === mobile) {
      return NextResponse.json(
        {
          error:
            "Advisor cannot give testimonial to themselves",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================================
    // CHECK EXISTING TESTIMONIAL
    // =====================================================

    const {
      data: existingTestimonial,
    } = await supabase
      .from("advisor_testimonials")
      .select("id")
      .eq("advisor_id", advisor_id)
      .eq("phone", mobile)
      .eq(
        "testimonial_type",
        testimonial_type
      )
      .maybeSingle();

    if (existingTestimonial) {
      return NextResponse.json(
        {
          error: `You already submitted a ${testimonial_type} testimonial for this advisor`,
        },
        {
          status: 400,
        }
      );
    }

    // =====================================================
    // DELETE OLD OTPS
    // =====================================================

    await supabase
      .from("testimonial_otps")
      .delete()
      .eq("advisor_id", advisor_id)
      .eq("phone", mobile);

    // =====================================================
    // GENERATE OTP
    // =====================================================

    const otp = generateOtp();

    const expiresAt = new Date(
      Date.now() +
        OTP_TTL_MINUTES * 60 * 1000
    ).toISOString();

    // =====================================================
    // SAVE OTP
    // =====================================================

    const {
      error: otpInsertError,
    } = await supabase
      .from("testimonial_otps")
      .insert({
        advisor_id,
        phone: mobile,
        otp,
        expires_at: expiresAt,
        is_used: false,
      });

    if (otpInsertError) {
      console.error(
        "[OTP INSERT ERROR]",
        otpInsertError
      );

      return NextResponse.json(
        {
          error: "Failed to save OTP",
        },
        {
          status: 500,
        }
      );
    }

    // =====================================================
    // SEND WHATSAPP OTP
    // =====================================================

    const whatsappPhone = `+${formatIndianPhone(
      mobile
    )}`;

    console.log("OTP:", otp);

    await sendWhatsAppTemplate({
      to: whatsappPhone,
      templateKey: "LOGIN_OTP",
      data: {
        otp,
      },
    });

    // =====================================================
    // SUCCESS
    // =====================================================

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
    });

  } catch (error) {
    console.error(
      "[TESTIMONIAL SEND OTP ERROR]",
      error
    );

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Unable to send OTP",
      },
      {
        status: 500,
      }
    );
  }
}