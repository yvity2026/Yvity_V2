import "server-only";

import { createAdminClient, createClient } from "@/lib/server";
import { NextResponse } from "next/server";
import {
  calculateTotalClients,
  calculateTotalExperienceYears,
} from "@/lib/advisor/publicMetrics";
import {
  getEffectivePlan,
  hasFoundingAdvisorBadge,
  hasVerifiedTick,
} from "@/lib/advisor/planFeatures";
import { ValidateUser } from "@/lib/auth/ValidateUser";

const DEFAULT_CARD_METRICS = {
  exp: "0",
  reviews: "0",
  recs: "0",
  clients: "0",
};

const PUBLIC_PROFILE_PATH_PREFIX = "/";
const SEARCHABLE_SERVICE_TAGS = ["Life Insurance", "Health Insurance"];
const PLAN_PRIORITY = {
  gold: 2,
  silver: 1,
  free: 0,
};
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

function buildProfileUrl(profileSlug) {
  if (!profileSlug) {
    return null;
  }

  return `${PUBLIC_PROFILE_PATH_PREFIX}${profileSlug}`;
}

function countRowsByAdvisorId(rows = []) {
  const counts = new Map();

  for (const row of rows) {
    if (!row.advisor_id) {
      continue;
    }

    counts.set(row.advisor_id, (counts.get(row.advisor_id) ?? 0) + 1);
  }

  return counts;
}

function deriveTags(services = [], achievements = []) {
  const tags = [];
  const serviceTypes = new Set(
    services.map((service) => service.service_type).filter(Boolean),
  );
  const achievementTitles = achievements
    .map((achievement) => achievement.title)
    .filter(Boolean);

  if (serviceTypes.has("Life Insurance")) {
    tags.push("Life Insurance");
  }

  if (serviceTypes.has("Health Insurance")) {
    tags.push("Health Insurance");
  }

  if (achievementTitles.some((value) => /\bMDRT\b/i.test(value))) {
    tags.push("MDRT");
  }

  if (achievementTitles.some((value) => /\bCOT\b/i.test(value))) {
    tags.push("COT");
  }

  if (achievementTitles.some((value) => /\bTOT\b/i.test(value))) {
    tags.push("TOT");
  }

  return tags;
}

function mapAdvisorToCard(
  profile,
  usersById,
  scoresByAdvisorId,
  servicesByAdvisorId,
  achievementsByAdvisorId,
  recommendationsCountByAdvisorId,
  testimonialsCountByAdvisorId,
) {
  const user = usersById.get(profile.advisor_id);

  if (!user) {
    return null;
  }

  const score = Number(
    scoresByAdvisorId.get(profile.advisor_id)?.total_score ?? 0,
  );
  const services = servicesByAdvisorId.get(profile.advisor_id) ?? [];
  const achievements = achievementsByAdvisorId.get(profile.advisor_id) ?? [];
  const effectivePlan = getEffectivePlan(
    profile.subscription_plan,
    profile.account_status,
  );
  const exp = calculateTotalExperienceYears(services);
  const clients = calculateTotalClients(services);
  const recs = recommendationsCountByAdvisorId.get(profile.advisor_id) ?? 0;
  const reviews = testimonialsCountByAdvisorId.get(profile.advisor_id) ?? 0;
  const tags = deriveTags(services, achievements);

  if (
    hasFoundingAdvisorBadge(profile.subscription_plan, profile.account_status)
  ) {
    tags.unshift("Founding Advisor");
  }

  return {
    id: profile.advisor_id,
    name: user.name,
    title: user.profession || profile.designation || "Insurance Advisor",
    location: user.city || "Location not available",
    // state: extractStateFromLocation(user.city || ""),
    avatarUrl: user.selfie_url || null,
    showVerifiedBadge: hasVerifiedTick(
      profile.subscription_plan,
      profile.account_status,
    ),
    showFoundingAdvisorBadge: hasFoundingAdvisorBadge(
      profile.subscription_plan,
      profile.account_status,
    ),
    score: Math.max(0, Math.min(100, score)),
    scoreLabel: "Verified Advisor",
    profileUrl: buildProfileUrl(profile.profile_slug),
    tags,
    serviceTypes: services
      .map((service) => service.service_type)
      .filter((serviceType) => SEARCHABLE_SERVICE_TAGS.includes(serviceType)),
    subscription_plan: effectivePlan,
    account_status: profile.account_status || "active",
    ...DEFAULT_CARD_METRICS,
    exp: exp,
    reviews: String(reviews),
    recs: String(recs),
    clients: String(clients),
  };
}

function compareAdvisors(left, right) {
  const leftPlanPriority =
    PLAN_PRIORITY[String(left?.subscription_plan || "free").toLowerCase()] ?? 0;
  const rightPlanPriority =
    PLAN_PRIORITY[String(right?.subscription_plan || "free").toLowerCase()] ??
    0;

  if (rightPlanPriority !== leftPlanPriority) {
    return rightPlanPriority - leftPlanPriority;
  }

  return Number(right?.score || 0) - Number(left?.score || 0);
}

function filterAdvisors(advisors, filters = {}) {
  const city = normalizeValue(filters.city);
  const name = normalizeValue(filters.name);
  // const state = normalizeValue(filters.state);
  const service = normalizeValue(filters.service);

  return advisors.filter((advisor) => {
    const matchesCity =
      !city || normalizeValue(advisor.location).includes(city);
    const matchesName = !name || normalizeValue(advisor.name).includes(name);
    // const matchesState =
    //   !state || normalizeValue(advisor.state).includes(state);
    const matchesService =
      !service ||
      (advisor.serviceTypes ?? []).some(
        (serviceType) => normalizeValue(serviceType) === service,
      );

    return matchesCity && matchesName && matchesService;
  });
}

export async function getLandingAdvisors() {
  const supabase = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createAdminClient()
    : await createClient();

  const user = await ValidateUser();

  const { data: profiles, error: profilesError } = await supabase
    .from("advisor_profiles")
    .select(
      `
    advisor_id,
    profile_slug,
    designation,
    subscription_plan,
    account_status,
    is_hero,
    is_landing
  `,
    )
    .eq("ispublic_profile", true)
    .eq("account_status", "active")
    .or("is_hero.eq.true,is_landing.eq.true")
    .not("profile_slug", "is", null);

  if (profilesError) {
    throw new Error(
      `Failed to load advisor profiles: ${profilesError.message}`,
    );
  }

  if (!profiles?.length) {
    return [];
  }

  const advisorIds = profiles.map((profile) => profile.advisor_id);

  const [
    usersResult,
    scoresResult,
    servicesResult,
    achievementsResult,
    recommendationsResult,
    testimonialsResult,
  ] = await Promise.all([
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
      .select("advisor_id, service_type, no_of_clients, from_year, to_year")
      .in("advisor_id", advisorIds),
    supabase
      .from("advisor_achievements")
      .select("advisor_id, title, achievement_year")
      .in("advisor_id", advisorIds),
    supabase
      .from("advisor_recommendations")
      .select("advisor_id")
      .in("advisor_id", advisorIds),
    supabase
      .from("advisor_testimonials")
      .select("advisor_id")
      .in("advisor_id", advisorIds),
  ]);

  if (usersResult.error) {
    throw new Error(`Failed to load users: ${usersResult.error.message}`);
  }

  if (scoresResult.error) {
    throw new Error(
      `Failed to load advisor scores: ${scoresResult.error.message}`,
    );
  }

  if (servicesResult.error) {
    throw new Error(
      `Failed to load advisor services: ${servicesResult.error.message}`,
    );
  }

  if (achievementsResult.error) {
    throw new Error(
      `Failed to load advisor achievements: ${achievementsResult.error.message}`,
    );
  }

  if (recommendationsResult.error) {
    throw new Error(
      `Failed to load advisor recommendations: ${recommendationsResult.error.message}`,
    );
  }

  if (testimonialsResult.error) {
    throw new Error(
      `Failed to load advisor testimonials: ${testimonialsResult.error.message}`,
    );
  }

  const usersById = new Map(
    (usersResult.data ?? []).map((user) => [user.id, user]),
  );
  const scoresByAdvisorId = new Map(
    (scoresResult.data ?? []).map((score) => [score.advisor_id, score]),
  );
  const servicesByAdvisorId = new Map();
  const achievementsByAdvisorId = new Map();
  const recommendationsCountByAdvisorId = countRowsByAdvisorId(
    recommendationsResult.data,
  );
  const testimonialsCountByAdvisorId = countRowsByAdvisorId(
    testimonialsResult.data,
  );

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

  const mappedAdvisors = profiles
    .map((profile) => {
      const advisor = mapAdvisorToCard(
        profile,
        usersById,
        scoresByAdvisorId,
        servicesByAdvisorId,
        achievementsByAdvisorId,
        recommendationsCountByAdvisorId,
        testimonialsCountByAdvisorId,
      );

      if (!advisor) return null;

      return {
        ...advisor,
        is_hero: profile.is_hero,
        is_landing: profile.is_landing,
      };
    })
    .filter(Boolean);

  const filteredAdvisors = user?.id
    ? mappedAdvisors.filter((advisor) => advisor.id !== user.id)
    : mappedAdvisors;

  const heroes = filteredAdvisors
    .filter((advisor) => advisor.is_hero)
    .sort(compareAdvisors);

  const landings = filteredAdvisors
    .filter((advisor) => advisor.is_landing)
    .sort(compareAdvisors);

  return {
    heroes,
    landings,
  };
}

export async function searchPublicAdvisors(filters = {}) {
  const advisors = await getPublicAdvisors();
  return filterAdvisors(advisors, filters);
}

