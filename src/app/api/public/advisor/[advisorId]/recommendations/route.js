import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, context) {
  const { advisorId } = await context.params;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_recommendations")
    .select("*")
    .eq("advisor_id", advisorId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data: data ?? [] });
}

export async function POST(request, context) {
  const { advisorId } = await context.params;
  const body = await request.json();
  const recommendations = Array.isArray(body.recommendations)
    ? body.recommendations.filter(Boolean)
    : [];

  if (recommendations.length === 0) {
    return NextResponse.json(
      { success: false, error: "Recommendations are required" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_recommendations")
    .insert({
      advisor_id: advisorId,
      name: body.name,
      email: body.email,
      mobile_number: body.mobileNumber || body.mobile_number,
      recommendations,
      status: "pending",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data }, { status: 201 });
}
