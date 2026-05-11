import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { ValidateUser } from "@/lib/auth/ValidateUser";

const supabase = createAdminClient();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const user = await ValidateUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit"), 10) || 50;
    const offset = parseInt(searchParams.get("offset"), 10) || 0;
    const statusFilter = searchParams.get("status");

    let query = supabase
      .from("advisor_payments")
      .select(
        `
        id,
        user_id,
        amount,
        currency,
        status,
        plan_id,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment_method,
        receipt,
        failure_reason,
        webhook_verified,
        paid_at,
        metadata,
        created_at,
        updated_at
      `,
        { count: "exact" },
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (statusFilter) {
      const validStatuses = ["paid", "failed", "processing", "created"];
      if (validStatuses.includes(statusFilter)) {
        query = query.eq("status", statusFilter);
      }
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { error: "Failed to fetch payments" },
        { status: 500 },
      );
    }

    const formattedData = (data || []).map((payment) => ({
      ...payment,
      paid_at_formatted: payment.paid_at
        ? new Date(payment.paid_at).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "-",
      created_at_formatted: new Date(payment.created_at).toLocaleDateString(
        "en-IN",
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        },
      ),
      amount_formatted: `INR ${(Number(payment.amount || 0) / 100).toFixed(2)}`,
    }));

    const total = count || 0;

    return NextResponse.json(
      {
        success: true,
        data: formattedData,
        pagination: {
          limit,
          offset,
          total,
          hasMore: offset + limit < total,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Payment fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
