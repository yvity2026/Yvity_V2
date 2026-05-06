import Razorpay from "razorpay";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 🔒 Backend-controlled plans
const PLANS = {
  silver: { amount: 100, name: "SILVER" },
  gold: { amount: 100, name: "GOLD" },
};

const PLAN_ORDER = {
  silver: 1,
  gold: 2,
};

const normalizeCertificateUrl = (value) =>
  typeof value === "string" ? value.trim() : "";

export async function POST(req) {
  try {
    const body = await req.json();
    const { planId } = body;
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are missing" },
        { status: 500 },
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const supabase = createAdminClient();

    //  1. AUTH (source of truth)
    const user = await ValidateUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    // 2. Validate plan
    const plan = PLANS[planId];
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    // 3. Reuse open checkout orders, but keep verified payments locked.
    const { data: processingPayment } = await supabase
      .from("advisor_payments")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "processing")
      .limit(1)
      .maybeSingle();

    if (processingPayment) {
      return NextResponse.json(
        { error: "Payment already in progress" },
        { status: 409 },
      );
    }

    const { data: existingOrder } = await supabase
      .from("advisor_payments")
      .select("id, amount, currency, plan_id, razorpay_order_id")
      .eq("user_id", userId)
      .eq("status", "created")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      existingOrder?.plan_id === planId &&
      existingOrder?.razorpay_order_id &&
      Number(existingOrder.amount) === plan.amount
    ) {
      return NextResponse.json({
        orderId: existingOrder.razorpay_order_id,
        amount: existingOrder.amount,
        currency: existingOrder.currency || "INR",
      });
    }

    if (existingOrder?.id) {
      await supabase
        .from("advisor_payments")
        .update({ status: "failed" })
        .eq("id", existingOrder.id);
    }

    // plan upgrade only to the higher hirarchy
    const { data: lastPayment } = await supabase
      .from("advisor_payments")
      .select("plan_id, status")
      .eq("user_id", userId)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: advisorProfile } = await supabase
      .from("advisor_profiles")
      .select(
        "subscription_plan, account_status, iridai_certificate_url, plan_active",
      )
      .eq("advisor_id", userId)
      .maybeSingle();

    if (lastPayment) {
      const currentLevel = PLAN_ORDER[lastPayment.plan_id] || 0;
      const newLevel = PLAN_ORDER[planId] || 0;
      const certificateUrl = normalizeCertificateUrl(
        advisorProfile?.iridai_certificate_url,
      );
      const hasIrdaiCertificate =
        Boolean(certificateUrl) && certificateUrl.toLowerCase() !== "pending";
      const samePlanAlreadyPurchased =
        advisorProfile?.subscription_plan === lastPayment.plan_id &&
        lastPayment.plan_id === planId;

      if (newLevel <= currentLevel) {
        if (samePlanAlreadyPurchased && advisorProfile?.plan_active) {
          if (!hasIrdaiCertificate) {
            return NextResponse.json({
              actionRequired: "upload_irdai",
              alreadyPaid: true,
              plan: lastPayment.plan_id,
              message: "Plan already purchased. Please upload your IRDAI details.",
            });
          }

          if (advisorProfile?.account_status === "under_review") {
            return NextResponse.json(
              {
                actionRequired: "await_review",
                alreadyPaid: true,
                plan: lastPayment.plan_id,
                message:
                  "Your IRDAI details are already submitted and pending admin review.",
              },
              { status: 409 },
            );
          }
        }

        return NextResponse.json(
          { error: "Only upgrades allowed" },
          { status: 400 },
        );
      }
    }

    // ✅ 4. Create Razorpay order
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        planId,
        userId,
      },
    });

    // ✅ 5. Insert into DB
    const { error } = await supabase.from("advisor_payments").insert({
      user_id: userId,
      amount: plan.amount,
      currency: "INR",
      status: "created",
      plan_id: planId,
      razorpay_order_id: order.id,
      receipt: order.receipt,
      metadata: {
        planName: plan.name,
      },
    });

    if (error) {
      console.error("DB insert error:", error);

      // ⚠️ optional: cancel order (Razorpay doesn't support true cancel, but log it)
      return NextResponse.json(
        { error: "Failed to store payment" },
        { status: 500 },
      );
    }

    // ✅ 6. Return safe response
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err) {
    console.error("Create order error:", err);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
