import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(_request, context) {
  const { advisorId: advisorKey, testimonialId } = await context.params;
  const supabase = createAdminClient();
  const resolvedProfile = await resolvePublicAdvisorProfile(supabase, advisorKey);

  if (!resolvedProfile) {
    return NextResponse.json(
      { success: false, error: "Advisor not found" },
      { status: 404 },
    );
  }

  if (!resolvedProfile.profile.ispublic_profile) {
    return NextResponse.json(
      { success: false, error: "Advisor profile is private" },
      { status: 403 },
    );
  }

  if (!resolvedProfile.profile.ispublic_testimonials) {
    return NextResponse.json(
      { success: false, error: "Testimonials are not public for this advisor" },
      { status: 403 },
    );
  }

  const { advisorId } = resolvedProfile;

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
