import { NextResponse } from "next/server";
import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";
import { createAdminClient } from "@/lib/supabase/server";
import { calculateTotalClients } from "@/lib/advisor/publicMetrics";

export async function GET(req, context) {
  try {
    const { id } = await context.params;
    const supabase = createAdminClient();
    const { data: users, error } = await supabase
      .from("users")
      .select(`
    *,
    advisor_scores (
      total_score
    ),
    advisor_profiles (
      *,
      advisor_roles (*)
    )
  `)
  .filter("roles", "cs", JSON.stringify(["advisor"]))
  .limit(1000);

    if (error || !Array.isArray(users)) {
      return NextResponse.json(
        { error: "Advisor data not found" },
        { status: 404 }
      );
    }

    const advisors = users.filter((user) => {
      try {
        const roles =
          typeof user.roles === "string"
            ? JSON.parse(user.roles)
            : user.roles;

        return Array.isArray(roles) && roles.includes("advisor");
      } catch {
        return false;
      }
    });

    if (error || !Array.isArray(advisors)) {
      return NextResponse.json({ error: "Advisor not found" }, { status: 404 });
    }

    const requestedKey = String(id || "").trim().toLowerCase();
    const data = advisors.find((advisor) => {
      const profile = Array.isArray(advisor.advisor_profiles)
        ? advisor.advisor_profiles[0]
        : advisor.advisor_profiles;
      const resolvedSlug = resolveAdvisorProfileSlug(
        profile?.profile_slug,
        advisor.name,
      );

      return advisor.id === id || resolvedSlug === requestedKey;
    });

    if (!data) {
      return NextResponse.json({ error: "Advisor not found" }, { status: 404 });
    }
    console.log(data);

    const profile = Array.isArray(data.advisor_profiles)
      ? data.advisor_profiles[0]
      : data.advisor_profiles;
    const plan = String(profile?.subscription_plan || "free").toLowerCase();
    const accountStatus = String(profile?.account_status || "active").toLowerCase();
    const effectivePlan =
      accountStatus === "active" && (plan === "silver" || plan === "gold")
        ? plan
        : "free";
    const allowedTestimonialTypes =
      effectivePlan === "gold"
        ? ["text", "audio", "video"]
        : effectivePlan === "silver"
          ? ["text", "audio"]
          : ["text"];

    if (!profile?.ispublic_profile) {
      return NextResponse.json({ error: "Advisor profile is private" }, { status: 403 });
    }

    await supabase.rpc("recalculate_advisor_score", {
      p_advisor: data.id,
    });

    const { data: freshScore, error: freshScoreError } = await supabase
      .from("advisor_scores")
      .select("total_score")
      .eq("advisor_id", data.id)
      .maybeSingle();

    if (freshScoreError) {
      console.error("Failed to fetch fresh advisor score:", freshScoreError);
    }

    const [
      testimonialCountResult,
      recommendationCountResult,
      servicesResult,
      viewCountResult,
      shareCountResult,
    ] = await Promise.all([
      supabase
        .from("advisor_testimonials")
        .select("id,testimonial_type,status", { count: "exact", head: true })
        .eq("advisor_id", data.id)
        .eq("status", "approved"),
      supabase
        .from("advisor_recommendations")
        .select("status")
        .eq("advisor_id", data.id),
      supabase
        .from("advisor_services")
        .select("no_of_clients")
        .eq("advisor_id", data.id),
      profile?.id
        ? supabase
            .from("advisor_profile_stats")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id)
            .eq("stats_type", "view")
        : Promise.resolve({ count: 0, error: null }),
      supabase
        .from("advisor_share_events")
        .select("id", { count: "exact", head: true })
        .eq("advisor_id", data.id),
    ]);

    const testimonialCount = (testimonialCountResult.data ?? []).filter(
      (item) =>
        item?.status === "approved" &&
        allowedTestimonialTypes.includes(item?.testimonial_type),
    ).length;
    const recommendationCount =
      effectivePlan === "free"
        ? 0
        : (recommendationCountResult.data ?? []).length;

    return NextResponse.json({
      success: true,
      data: {
        ...data,
        advisor_score: {
          total: freshScore?.total_score ?? 0,
          max: 100,
        },
        profile_summary: {
          testimonials: testimonialCount,
          recommendations: recommendationCount,
          profile_shares: shareCountResult.count ?? 0,
          profile_views: viewCountResult.count ?? 0,
          clients: calculateTotalClients(servicesResult.data ?? []),
          member_since_year: data?.created_at?.slice(0, 4) || "",
        },
        advisor_profiles: profile
          ? {
            ...profile,
            is_verified: profile.profile_status || false,
          }
          : null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
