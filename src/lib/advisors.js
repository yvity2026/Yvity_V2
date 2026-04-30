import "server-only";

import { createAdminClient, createClient } from "@/lib/server";

const DEFAULT_CARD_METRICS = {
  exp: "0",
  reviews: "0",
  recs: "0",
  clients: "0",
};

const DASHBOARD_PATH_PREFIX = "/dashboard/";
const SEARCHABLE_SERVICE_TAGS = ["Life Insurance", "Health Insurance"];

function normalizeValue(value) {
  return (value ?? "").trim().toLowerCase();
}

// function extractStateFromLocation(location) {
//   if (!location?.includes(",")) {
//     return "";
//   }
//
//   const segments = location.split(",");
//   return segments[segments.length - 1]?.trim() ?? "";
// }

function getDashboardBaseUrl() {
  const envUrl =
    process.env.NODE_ENV === "production"
      ? process.env.DASHBOARD_PRODUCTION_URL
      : process.env.DASHBOARD_LOCAL_URL;
  const normalizedUrl = envUrl?.trim();

  if (!normalizedUrl) {
    return "";
  }

  if (/^https?:\/\//i.test(normalizedUrl)) {
    return normalizedUrl.replace(/\/+$/, "");
  }

  const protocol =
    process.env.NODE_ENV === "production" ? "https://" : "http://";

  return `${protocol}${normalizedUrl}`.replace(/\/+$/, "");
}

function buildProfileUrl(profileSlug) {
  const baseUrl = getDashboardBaseUrl();

  if (!baseUrl || !profileSlug) {
    return null;
  }

  return `${baseUrl}${DASHBOARD_PATH_PREFIX}${profileSlug}`;
}

function deriveTags(services = [], achievements = []) {
  const tags = [];
  const serviceTypes = new Set(
    services.map((service) => service.service_type).filter(Boolean)
  );
  const achievementValues = achievements
    .map((achievement) => achievement.achievement_year)
    .filter(Boolean);

  if (serviceTypes.has("Life Insurance")) {
    tags.push("Life Insurance");
  }

  if (serviceTypes.has("Health Insurance")) {
    tags.push("Health Insurance");
  }

  if (achievementValues.some((value) => value.startsWith("MDRT"))) {
    tags.push("MDRT");
  }

  if (achievementValues.some((value) => value.startsWith("COT"))) {
    tags.push("COT");
  }

  if (achievementValues.some((value) => value.startsWith("TOT"))) {
    tags.push("TOT");
  }

  return tags;
}

function mapAdvisorToCard(profile, usersById, scoresByAdvisorId, servicesByAdvisorId, achievementsByAdvisorId) {
  const user = usersById.get(profile.advisor_id);

  if (!user) {
    return null;
  }

  const score = Number(scoresByAdvisorId.get(profile.advisor_id)?.total_score ?? 0);
  const services = servicesByAdvisorId.get(profile.advisor_id) ?? [];
  const achievements = achievementsByAdvisorId.get(profile.advisor_id) ?? [];

  return {
    id: profile.advisor_id,
    name: user.name,
    title: user.profession || profile.designation || "Insurance Advisor",
    location: user.city || "Location not available",
    // state: extractStateFromLocation(user.city || ""),
    avatarUrl: user.selfie_url || null,
    showVerifiedBadge: profile.subscription_plan === "gold",
    score: Math.max(0, Math.min(100, score)),
    scoreLabel: "Verified Advisor",
    profileUrl: buildProfileUrl(profile.profile_slug),
    tags: deriveTags(services, achievements),
    serviceTypes: services
      .map((service) => service.service_type)
      .filter((serviceType) => SEARCHABLE_SERVICE_TAGS.includes(serviceType)),
    ...DEFAULT_CARD_METRICS,
  };
}

function filterAdvisors(advisors, filters = {}) {
  const city = normalizeValue(filters.city);
  const name = normalizeValue(filters.name);
  // const state = normalizeValue(filters.state);
  const service = normalizeValue(filters.service);

  return advisors.filter((advisor) => {
    const matchesCity = !city || normalizeValue(advisor.location).includes(city);
    const matchesName = !name || normalizeValue(advisor.name).includes(name);
    // const matchesState =
    //   !state || normalizeValue(advisor.state).includes(state);
    const matchesService =
      !service ||
      (advisor.serviceTypes ?? []).some(
        (serviceType) => normalizeValue(serviceType) === service
      );

    return matchesCity && matchesName && matchesService;
  });
}

export async function getPublicAdvisors() {
  const supabase =
    process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : await createClient();

  const { data: profiles, error: profilesError } = await supabase
    .from("advisor_profiles")
    .select("advisor_id, profile_slug, designation, subscription_plan")
    .eq("ispublic_profile", true)
    .not("profile_slug", "is", null);

  if (profilesError) {
    throw new Error(`Failed to load advisor profiles: ${profilesError.message}`);
  }

  if (!profiles?.length) {
    return [];
  }

  const advisorIds = profiles.map((profile) => profile.advisor_id);

  const [usersResult, scoresResult, servicesResult, achievementsResult] =
    await Promise.all([
      supabase
        .from("users")
        .select("id, name, profession, city, selfie_url")
        .in("id", advisorIds),
      supabase
        .from("advisor_scores")
        .select("advisor_id, total_score")
        .in("advisor_id", advisorIds),
      supabase
        .from("advisor_services")
        .select("advisor_id, service_type")
        .in("advisor_id", advisorIds),
      supabase
        .from("advisor_achievements")
        .select("advisor_id, achievement_year")
        .in("advisor_id", advisorIds),
    ]);

  if (usersResult.error) {
    throw new Error(`Failed to load users: ${usersResult.error.message}`);
  }

  if (scoresResult.error) {
    throw new Error(`Failed to load advisor scores: ${scoresResult.error.message}`);
  }

  if (servicesResult.error) {
    throw new Error(`Failed to load advisor services: ${servicesResult.error.message}`);
  }

  if (achievementsResult.error) {
    throw new Error(
      `Failed to load advisor achievements: ${achievementsResult.error.message}`
    );
  }

  const usersById = new Map(
    (usersResult.data ?? []).map((user) => [user.id, user])
  );
  const scoresByAdvisorId = new Map(
    (scoresResult.data ?? []).map((score) => [score.advisor_id, score])
  );
  const servicesByAdvisorId = new Map();
  const achievementsByAdvisorId = new Map();

  for (const service of servicesResult.data ?? []) {
    const list = servicesByAdvisorId.get(service.advisor_id) ?? [];
    list.push(service);
    servicesByAdvisorId.set(service.advisor_id, list);
  }

  for (const achievement of achievementsResult.data ?? []) {
    const list = achievementsByAdvisorId.get(achievement.advisor_id) ?? [];
    list.push(achievement);
    achievementsByAdvisorId.set(achievement.advisor_id, list);
  }

  return profiles
    .map((profile) =>
      mapAdvisorToCard(
        profile,
        usersById,
        scoresByAdvisorId,
        servicesByAdvisorId,
        achievementsByAdvisorId
      )
    )
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

export async function searchPublicAdvisors(filters = {}) {
  const advisors = await getPublicAdvisors();
  return filterAdvisors(advisors, filters);
}
