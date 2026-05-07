import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/server";

export const dynamic = "force-dynamic";

function getMonthRange(offset = 0) {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  start.setMonth(start.getMonth() + offset);

  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function getCountInRange(items, field, range) {
  return items.filter((item) => {
    const value = item?.[field];
    if (!value) return false;
    return value >= range.start && value < range.end;
  }).length;
}

function getPercentGrowth(currentCount, previousCount) {
  if (previousCount <= 0) {
    return currentCount > 0 ? "100%" : "0%";
  }

  return `${Math.round(((currentCount - previousCount) / previousCount) * 100)}%`;
}

function getNumberGrowth(currentCount, previousCount) {
  return String(currentCount - previousCount);
}

export async function GET() {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const supabase = createAdminClient();

    const { data: profile, error: profileError } = await supabase
      .from("advisor_profiles")
      .select("id,subscription_plan,account_status")
      .eq("advisor_id", advisor.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    const [
      profileStatsResult,
      testimonialsResult,
      recommendationsResult,
      shareEventsResult,
    ] = await Promise.all([
      profile?.id
        ? supabase
            .from("advisor_profile_stats")
            .select("stats_type,created_at")
            .eq("profile_id", profile.id)
        : Promise.resolve({ data: [], error: null }),
      supabase
        .from("advisor_testimonials")
        .select("status,created_at")
        .eq("advisor_id", advisor.id),
      supabase
        .from("advisor_recommendations")
        .select("status,created_at")
        .eq("advisor_id", advisor.id),
      supabase
        .from("advisor_share_events")
        .select("share_type,created_at")
        .eq("advisor_id", advisor.id),
    ]);

    const queryErrors = [
      profileStatsResult.error,
      testimonialsResult.error,
      recommendationsResult.error,
      shareEventsResult.error,
    ].filter(Boolean);

    if (queryErrors.length > 0) {
      throw queryErrors[0];
    }

    const currentMonth = getMonthRange(0);
    const previousMonth = getMonthRange(-1);
    const plan = String(profile?.subscription_plan || "free").toLowerCase();
    const accountStatus = String(profile?.account_status || "active").toLowerCase();
    const effectivePlan =
      accountStatus === "active" && (plan === "silver" || plan === "gold")
        ? plan
        : "free";

    const viewEvents = (profileStatsResult.data ?? []).filter(
      (item) => item.stats_type === "view",
    );
    const approvedTestimonials = (testimonialsResult.data ?? []).filter(
      (item) => item.status === "approved",
    );
    const countedRecommendations =
      effectivePlan === "free" ? [] : recommendationsResult.data ?? [];
    const shareEvents = shareEventsResult.data ?? [];

    const stats = [
      {
        label: "Profile Views",
        value: String(viewEvents.length),
        growth: getPercentGrowth(
          getCountInRange(viewEvents, "created_at", currentMonth),
          getCountInRange(viewEvents, "created_at", previousMonth),
        ),
      },
      {
        label: "Testimonials",
        value: String(approvedTestimonials.length),
        growth: getNumberGrowth(
          getCountInRange(approvedTestimonials, "created_at", currentMonth),
          getCountInRange(approvedTestimonials, "created_at", previousMonth),
        ),
      },
      {
        label: "Recommendations",
        value: String(countedRecommendations.length),
        growth: getNumberGrowth(
          getCountInRange(countedRecommendations, "created_at", currentMonth),
          getCountInRange(countedRecommendations, "created_at", previousMonth),
        ),
      },
      {
        label: "Profile Shares",
        value: String(shareEvents.length),
        growth: getPercentGrowth(
          getCountInRange(shareEvents, "created_at", currentMonth),
          getCountInRange(shareEvents, "created_at", previousMonth),
        ),
      },
    ];

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Failed to load advisor dashboard stats:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load advisor stats" },
      { status: 500 },
    );
  }
}
