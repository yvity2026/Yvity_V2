import Razorpay from "razorpay";
import { ValidateUser } from "@/lib/auth/ValidateUser";
import {
  evaluatePlanChange,
  getPlanChangeMessage,
} from "@/lib/plan/subscriptionRules";
import { createAdminClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const supabase = createAdminClient();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const { toPlan } = body;
    const allowedPlans = ["silver", "gold"];

    if (!toPlan || typeof toPlan !== "string" || !allowedPlans.includes(toPlan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const user = await ValidateUser();

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .select(
        "subscription_plan, subscription_activated_at, subscription_expires_at, plan_active",
      )
      .eq("advisor_id", user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const evaluation = evaluatePlanChange(profile, toPlan);

    if (!evaluation.allowed) {
      return NextResponse.json(
        { error: getPlanChangeMessage(evaluation.reason) },
        { status: 400 },
      );
    }

    if (!evaluation.payablePaise || evaluation.payablePaise <= 0) {
      return NextResponse.json(
        { error: "Invalid payable amount for paid plan" },
        { status: 500 },
      );
    }

    const order = await razorpay.orders.create({
      amount: evaluation.payablePaise,
      currency: "INR",
      receipt: `advisor_subscription_${Date.now()}`,
      notes: {
        userId: user.id,
        source: "advisor_subscriptions",
        fromPlan: evaluation.snapshot.effectivePlan,
        toPlan,
        preserveBillingCycle: String(evaluation.preserveBillingCycle),
      },
    });

    if (!order?.id) {
      return NextResponse.json({ error: "Order creation failed" }, { status: 500 });
    }

    const { error: insertError } = await supabase.from("advisor_payments").insert({
      user_id: user.id,
      amount: evaluation.payablePaise,
      currency: "INR",
      status: "created",
      plan_id: toPlan,
      razorpay_order_id: order.id,
      receipt: order.receipt,
      metadata: {
        source: "advisor_subscriptions",
        fromPlan: evaluation.snapshot.effectivePlan,
        toPlan,
        preserveBillingCycle: evaluation.preserveBillingCycle,
        payablePaise: evaluation.payablePaise,
        activatedAt: profile.subscription_activated_at,
        expiresAt: profile.subscription_expires_at,
      },
    });

    if (insertError) {
      console.error("Subscription order insert failed:", insertError);
      return NextResponse.json({ error: "DB insert failed" }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: evaluation.payablePaise,
      currency: "INR",
      toPlan,
    });
  } catch (err) {
    console.error("Subscription order creation failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
