import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, context) {
  const { advisorId: advisorKey } = await context.params;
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

  const plan = String(
    resolvedProfile.profile.subscription_plan || "free",
  ).toLowerCase();
  const accountStatus = String(
    resolvedProfile.profile.account_status || "active",
  ).toLowerCase();
  const effectivePlan =
    accountStatus === "active" && (plan === "silver" || plan === "gold")
      ? plan
      : "free";

  if (effectivePlan === "free") {
    return NextResponse.json({ success: true, data: [] });
  }

  const { advisorId } = resolvedProfile;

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
  const { advisorId: advisorKey } = await context.params;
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

  const plan = String(
    resolvedProfile.profile.subscription_plan || "free",
  ).toLowerCase();
  const accountStatus = String(
    resolvedProfile.profile.account_status || "active",
  ).toLowerCase();
  const effectivePlan =
    accountStatus === "active" && (plan === "silver" || plan === "gold")
      ? plan
      : "free";

  if (effectivePlan === "free") {
    return NextResponse.json(
      {
        success: false,
        error: "Recommendations are available only for Silver and Gold advisors.",
      },
      { status: 403 },
    );
  }

  const { advisorId } = resolvedProfile;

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
