import { NextResponse } from "next/server";
import { ValidateAdvisor } from "@/lib/auth/ValidateAdvisor";
import { createAdminClient } from "@/lib/server";
import {
  calculateTotalClients,
  calculateTotalExperienceYears,
} from "@/lib/advisor/publicMetrics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const advisor = await ValidateAdvisor();

    if (!advisor?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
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

    const [
      servicesResult,
      testimonialsResult,
      recommendationsResult,
      viewsResult,
    ] = await Promise.all([
      supabase
        .from("advisor_services")
        .select("from_year,to_year,no_of_clients")
        .eq("advisor_id", advisor.id),
      supabase
        .from("advisor_testimonials")
        .select("id,testimonial_type,status", { count: "exact", head: true })
        .eq("advisor_id", advisor.id)
        .eq("status", "approved"),
      supabase
        .from("advisor_recommendations")
        .select("status")
        .eq("advisor_id", advisor.id),
      profile?.id
        ? supabase
            .from("advisor_profile_stats")
            .select("id", { count: "exact", head: true })
            .eq("profile_id", profile.id)
            .eq("stats_type", "view")
        : Promise.resolve({ count: 0, error: null }),
    ]);

    const queryErrors = [
      servicesResult.error,
      testimonialsResult.error,
      recommendationsResult.error,
      viewsResult.error,
    ].filter(Boolean);

    if (queryErrors.length > 0) {
      throw queryErrors[0];
    }

    const services = servicesResult.data ?? [];
    const testimonialCount = (testimonialsResult.data ?? []).filter(
      (item) =>
        item?.status === "approved" &&
        allowedTestimonialTypes.includes(item?.testimonial_type),
    ).length;
    const recommendationCount =
      effectivePlan === "free" ? 0 : (recommendationsResult.data ?? []).length;

    return NextResponse.json({
      success: true,
      data: {
        exp: calculateTotalExperienceYears(services),
        testimonials: testimonialCount,
        recommendations: recommendationCount,
        clients: calculateTotalClients(services),
        profile_views: viewsResult.count ?? 0,
        member_since_year: advisor?.created_at?.slice(0, 4) || "",
      },
    });
  } catch (error) {
    console.error("Failed to load advisor public view summary:", error);

    return NextResponse.json(
      { success: false, error: error?.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
