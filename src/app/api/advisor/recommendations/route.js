import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import {
  DEFAULT_RECOMMENDATION_POINTS,
  getRecommendationScore,
  hasRecommendationBonus,
} from "@/lib/advisor-score/recommendationScoring";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeStatus(status) {
  return String(status || "").trim().toLowerCase();
}

export async function GET() {
  const user = await ValidateAdvisor();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data: rows, error } = await supabase
    .from("advisor_recommendations")
    .select(
      "id,advisor_id,user_id,recommendations,mobile_number,is_mobile_verified,status,created_at,updated_at,points",
    )
    .eq("advisor_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const recommendations = rows ?? [];
  const userIds = [
    ...new Set(recommendations.map((item) => item.user_id).filter(Boolean)),
  ];

  let usersById = new Map();

  if (userIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id,name,profession,city")
      .in("id", userIds);

    if (usersError) {
      return NextResponse.json({ error: usersError.message }, { status: 500 });
    }

    usersById = new Map((users ?? []).map((item) => [item.id, item]));
  }

  const enrichedRecommendations = recommendations.map((item) => ({
    ...item,
    user: item.user_id ? usersById.get(item.user_id) ?? null : null,
  }));

  const pendingRecommendations = enrichedRecommendations.filter(
    (item) => normalizeStatus(item.status) === "pending",
  );
  const verifiedRecommendations = enrichedRecommendations.filter(
    (item) => normalizeStatus(item.status) === "approved",
  );
  const recommendationCount = enrichedRecommendations.length;
  const scorePoints = getRecommendationScore(recommendationCount);
  const hasUnlockedBonus = hasRecommendationBonus(recommendationCount);

  return NextResponse.json({
    success: true,
    data: enrichedRecommendations,
    summary: {
      total: enrichedRecommendations.length,
      pending: pendingRecommendations.length,
      verified: verifiedRecommendations.length,
      scorePoints,
      hasRecommendationBonus: hasUnlockedBonus,
    },
  });
}

export async function POST(request) {
  const user = await ValidateAdvisor();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const recommendations = Array.isArray(body.recommendations)
    ? body.recommendations.filter(Boolean)
    : [];

  if (recommendations.length === 0) {
    return NextResponse.json(
      { error: "Recommendations are required" },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const { data: profile, error: profileError } = await supabase
    .from("advisor_profiles")
    .select("subscription_plan,account_status")
    .eq("advisor_id", user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  const plan = String(profile?.subscription_plan || "free").toLowerCase();
  const accountStatus = String(profile?.account_status || "active").toLowerCase();
  const effectivePlan =
    accountStatus === "active" && (plan === "silver" || plan === "gold")
      ? plan
      : "free";

  if (effectivePlan === "free") {
    return NextResponse.json(
      {
        error: "Recommendations are available only for Silver and Gold advisors",
      },
      { status: 403 },
    );
  }

  const { data, error } = await supabase
    .from("advisor_recommendations")
    .insert({
      advisor_id: user.id,
      recommendations,
      status: "approved",
      points: DEFAULT_RECOMMENDATION_POINTS,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.rpc("recalculate_advisor_score", {
    p_advisor: user.id,
  });

  return NextResponse.json({ success: true, data }, { status: 201 });
}
