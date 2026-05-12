import "server-only";

import { createAdminClient, createClient } from "@/lib/server";
import { hasVerifiedTick } from "@/lib/advisor/planFeatures";

function normalizeCity(value) {
  return String(value || "").trim().toLowerCase();
}

export async function getLandingStats() {
  const supabase = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createAdminClient()
    : await createClient();

  const { data: profiles, error: profilesError } = await supabase
    .from("advisor_profiles")
    .select("advisor_id, subscription_plan, account_status, profile_status")
    .eq("ispublic_profile", true)
    .eq("account_status", "active");

  if (profilesError) {
    throw new Error(`Failed to load advisor profiles: ${profilesError.message}`);
  }

  const advisorIds = (profiles ?? [])
    .map((profile) => profile.advisor_id)
    .filter(Boolean);

  let cityCount = 0;

  if (advisorIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id, city")
      .in("id", advisorIds);

    if (usersError) {
      throw new Error(`Failed to load advisor cities: ${usersError.message}`);
    }

    cityCount = new Set(
      (users ?? [])
        .map((user) => normalizeCity(user.city))
        .filter(Boolean),
    ).size;
  }

  const verifiedAdvisorsCount = (profiles ?? []).filter(
    (profile) =>
      Boolean(profile?.profile_status) ||
      hasVerifiedTick(profile?.subscription_plan, profile?.account_status),
  ).length;

  const { data: testimonials, error: testimonialsError } = await supabase
    .from("advisor_testimonials")
    .select("is_verified, is_mobile_verified");

  if (testimonialsError) {
    throw new Error(
      `Failed to load advisor testimonials: ${testimonialsError.message}`,
    );
  }

  const verifiedReviewsCount = (testimonials ?? []).filter(
    (item) => item?.is_verified || item?.is_mobile_verified,
  ).length;

  return {
    verifiedAdvisors: verifiedAdvisorsCount,
    citiesCovered: cityCount,
    verifiedReviews: verifiedReviewsCount,
  };
}
