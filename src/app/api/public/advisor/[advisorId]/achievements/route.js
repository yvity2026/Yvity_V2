import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { advisorId: advisorKey } = await params;

  if (!advisorKey) {
    return NextResponse.json(
      { success: false, error: "Advisor ID is required" },
      { status: 400 },
    );
  }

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

  if (!resolvedProfile.profile.ispublic_achievements) {
    return NextResponse.json({ success: true, data: [] });
  }

  const { advisorId } = resolvedProfile;

  const { data, error } = await supabase
    .from("advisor_achievements")
    .select("*")
    .eq("advisor_id", advisorId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true, data: data ?? [] });
}
