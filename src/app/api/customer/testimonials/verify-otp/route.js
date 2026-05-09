import { createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function normalizeIndianMobile(phone) {
  return phone.replace(/\D/g, "").slice(-10);
}

export async function POST(request) {
  try {
    const supabase = createAdminClient();

    const body = await request.json();

    const {
      advisor_id,
      phone,
      otp,
    } = body;
    console.log("body for the verify", body)

    // =========================================================
    // VALIDATIONS
    // =========================================================

    if (!advisor_id) {
      return NextResponse.json(
        { error: "Advisor ID is required" },
        { status: 400 }
      );
    }

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    if (!otp) {
      return NextResponse.json(
        { error: "OTP is required" },
        { status: 400 }
      );
    }

    const mobile = normalizeIndianMobile(phone);

const normalizedOtp = String(otp || "").trim();



    // =========================================================
    // FIND ACTIVE OTP
    // =========================================================

    const { data: otpRow, error: otpError } = await supabase
      .from("testimonial_otps")
      .select("*")
      .eq("advisor_id", advisor_id)
      .eq("phone", mobile)
      .eq("otp", normalizedOtp)
      .eq("is_used", false)
      .single();
      console.log(otpError)

    if (otpError || !otpRow) {
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    // =========================================================
    // CHECK EXPIRY
    // =========================================================

    const now = new Date();

    const expiry = new Date(otpRow.expires_at);

    if (expiry < now) {
      // delete expired otp
      await supabase
        .from("testimonial_otps")
        .delete()
        .eq("id", otpRow.id);

      return NextResponse.json(
        { error: "OTP expired" },
        { status: 400 }
      );
    }

    // =========================================================
    // MARK OTP AS USED
    // =========================================================

    const { error: updateError } = await supabase
      .from("testimonial_otps")
      .update({
        is_used: true,
      })
      .eq("id", otpRow.id);

    if (updateError) {
      console.error("[OTP VERIFY UPDATE ERROR]", updateError);

      return NextResponse.json(
        { error: "Failed to verify OTP" },
        { status: 500 }
      );
    }

    // =========================================================
    // OPTIONAL CLEANUP DELETE
    // =========================================================

    await supabase
      .from("testimonial_otps")
      .delete()
      .eq("id", otpRow.id);

    // =========================================================
    // SUCCESS
    // =========================================================

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
    });

  } catch (error) {
    console.error("[VERIFY OTP ERROR]", error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Something went wrong while verifying OTP",
      },
      { status: 500 }
    );
  }
}