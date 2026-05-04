import crypto from "crypto";
import { activateAdvisorPlan } from "@/lib/advisor/activateAdvisorPlan";
import { generateToken } from "@/lib/auth/jwt/GenerateToken";
import { createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const supabase = createAdminClient();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment fields" },
        { status: 400 },
      );
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const { data: existingPayment, error: fetchError } = await supabase
      .from("advisor_payments")
      .select("*")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (fetchError || !existingPayment) {
      return NextResponse.json(
        { error: "Payment record not found" },
        { status: 404 },
      );
    }

    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, roles")
      .eq("id", existingPayment.user_id)
      .maybeSingle();

    if (userError || !user) {
      console.error("Failed to fetch payment user:", userError);
      return NextResponse.json(
        { error: "Payment user not found" },
        { status: 404 },
      );
    }

    const { data: currentProfile } = await supabase
      .from("advisor_profiles")
      .select("subscription_plan, profile_status, account_status, plan_active")
      .eq("advisor_id", user.id)
      .maybeSingle();

    const alreadyActivatedForPlan =
      existingPayment.status === "paid" &&
      currentProfile?.subscription_plan === existingPayment.plan_id &&
      currentProfile?.profile_status === true &&
      currentProfile?.account_status === "active" &&
      currentProfile?.plan_active === true;

    if (alreadyActivatedForPlan) {
      const response = NextResponse.json({
        success: true,
        status: "paid",
        plan: existingPayment.plan_id,
        message: "Already processed",
        activation: {
          roles: Array.isArray(user.roles) ? user.roles : ["customer", "advisor"],
          plan: existingPayment.plan_id,
          profile: currentProfile,
        },
      });

      const sessionToken = generateToken(
        {
          id: user.id,
          roles: Array.isArray(user.roles) ? user.roles : ["customer", "advisor"],
        },
        "30d",
      );

      response.cookies.set("session", sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return response;
    }

    const { data: activationData, error: activationError } =
      await activateAdvisorPlan(
        supabase,
        user.id,
        existingPayment.plan_id,
        user.roles,
      );

    if (activationError) {
      console.error("Failed to activate paid plan:", activationError);
      return NextResponse.json(
        { error: activationError.message || "Failed to activate paid plan" },
        { status: 500 },
      );
    }

    const { error: updateError } = await supabase
      .from("advisor_payments")
      .update({
        status: "paid",
        razorpay_payment_id,
        razorpay_signature,
      })
      .eq("razorpay_order_id", razorpay_order_id);

    if (updateError) {
      console.error("Payment update error:", updateError);
      return NextResponse.json(
        { error: "DB update failed" },
        { status: 500 },
      );
    }

    const response = NextResponse.json({
      success: true,
      status: "paid",
      plan: existingPayment.plan_id,
      activation: activationData,
    });

    const sessionToken = generateToken(
      {
        id: user.id,
        roles: activationData.roles,
      },
      "30d",
    );

    response.cookies.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (err) {
    console.error("Verify payment error:", err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
