import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(_request, context) {
  const { advisorId, testimonialId } = await context.params;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("advisor_testimonials")
    .update({ is_verified: true, status: "pending" })
    .eq("id", testimonialId)
    .eq("advisor_id", advisorId)
    .select()
    .single();

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function POST(request, context) {
  return PATCH(request, context);
}
