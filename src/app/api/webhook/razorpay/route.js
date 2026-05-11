import { createAdminClient } from "@/lib/supabase/server";
import crypto from "crypto";
import { NextResponse } from "next/server";

const supabase = createAdminClient();

const normalizeRoles = (roles) => {
  if (Array.isArray(roles)) return roles;

  if (typeof roles === "string") {
    try {
      const parsed = JSON.parse(roles);
      return Array.isArray(parsed) ? parsed : ["customer"];
    } catch {
      return ["customer"];
    }
  }

  return ["customer"];
};

const addOneYear = () => {
  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 1);
  return expiry.toISOString();
};

const toDateString = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (signature !== expectedSignature) {
      return new NextResponse("Invalid signature", { status: 400 });
    }

    const event = JSON.parse(rawBody);

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const orderId = payment.order_id;
      const paymentId = payment.id;
      const now = new Date().toISOString();

      const { data: dbPayment, error: fetchError } = await supabase
        .from("advisor_payments")
        .select("id, user_id, plan_id, status, metadata")
        .eq("razorpay_order_id", orderId)
        .maybeSingle();

      if (fetchError || !dbPayment) {
        console.error("Payment not found for order:", orderId, fetchError);
        return NextResponse.json({ status: "not_found" });
      }

      if (dbPayment.status === "paid") {
        return NextResponse.json({ status: "already_processed" });
      }

      const { error: paymentUpdateError } = await supabase
        .from("advisor_payments")
        .update({
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
          payment_method: payment.method,
          status: "paid",
          webhook_verified: true,
          paid_at: now,
        })
        .eq("id", dbPayment.id);

      if (paymentUpdateError) {
        console.error("Payment update error:", paymentUpdateError);
        return NextResponse.json({ status: "db_error" });
      }

      const paymentMetadata =
        dbPayment?.metadata && typeof dbPayment.metadata === "object"
          ? dbPayment.metadata
          : {};

      if (paymentMetadata.source === "advisor_subscriptions") {
        const { data: existingProfile, error: existingProfileError } = await supabase
          .from("advisor_profiles")
          .select(
            "subscription_activated_at, subscription_expires_at",
          )
          .eq("advisor_id", dbPayment.user_id)
          .maybeSingle();

        if (existingProfileError || !existingProfile) {
          console.error(
            "Subscription webhook profile fetch error:",
            existingProfileError,
          );
          return NextResponse.json({ status: "profile_fetch_error" });
        }

        const preserveBillingCycle = Boolean(paymentMetadata.preserveBillingCycle);
        const activatedAt =
          (preserveBillingCycle && toDateString(paymentMetadata.activatedAt)) || now;
        const expiresAt =
          (preserveBillingCycle && toDateString(paymentMetadata.expiresAt)) ||
          addOneYear();

        const { error: subscriptionProfileUpdateError } = await supabase
          .from("advisor_profiles")
          .update({
            subscription_plan: dbPayment.plan_id,
            plan_active: true,
            subscription_activated_at: activatedAt,
            subscription_expires_at: expiresAt,
            updated_at: now,
          })
          .eq("advisor_id", dbPayment.user_id);

        if (subscriptionProfileUpdateError) {
          console.error(
            "Subscription webhook profile update error:",
            subscriptionProfileUpdateError,
          );
          return NextResponse.json({ status: "profile_update_error" });
        }

        return NextResponse.json({ status: "ok" });
      }

      const { data: existingUser, error: userFetchError } = await supabase
        .from("users")
        .select("roles")
        .eq("id", dbPayment.user_id)
        .maybeSingle();

      if (userFetchError) {
        console.error("Failed to fetch user for webhook:", userFetchError);
        return NextResponse.json({ status: "user_fetch_error" });
      }

      const currentRoles = normalizeRoles(existingUser?.roles);
      const nextRoles = currentRoles.includes("advisor")
        ? currentRoles
        : [...currentRoles, "advisor"];

      const { error: profileUpdateError } = await supabase
        .from("advisor_profiles")
        .update({
          subscription_plan: dbPayment.plan_id,
          profile_status: true,
          plan_active: true,
          subscription_activated_at: now,
          subscription_expires_at: addOneYear(),
          account_status: "under_review",
          updated_at: now,
        })
        .eq("advisor_id", dbPayment.user_id);

      if (profileUpdateError) {
        console.error("Profile update error from webhook:", profileUpdateError);
        return NextResponse.json({ status: "profile_update_error" });
      }

      const { error: userUpdateError } = await supabase
        .from("users")
        .update({
          roles: nextRoles,
          // Only advisor_profiles supports the review-state workflow.
          account_status: "active",
          account_status_updated_at: now,
          account_status_reason: null,
          is_active: true,
        })
        .eq("id", dbPayment.user_id);

      if (userUpdateError) {
        console.error("User update error from webhook:", userUpdateError);
        return NextResponse.json({ status: "user_update_error" });
      }
    }

    if (event.event === "payment.failed") {
      const payment = event.payload.payment.entity;

      await supabase
        .from("advisor_payments")
        .update({
          status: "failed",
          failure_reason: payment.error_description,
          webhook_verified: true,
        })
        .eq("razorpay_order_id", payment.order_id);
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("Webhook error:", err);
    return new NextResponse("Webhook error", { status: 500 });
  }
}
