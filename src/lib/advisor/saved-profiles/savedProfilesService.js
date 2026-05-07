/**
 * Saved Profiles Service
 * Handles all business logic for saved advisor profiles
 * Uses clean architecture similar to getPublicAdvisors
 */

import { createAdminClient } from "@/lib/supabase/server";
import {
  getEffectivePlan,
  hasFoundingAdvisorBadge,
  hasVerifiedTick,
} from "@/lib/advisor/planFeatures";

const DEFAULT_CARD_METRICS = {
  exp: "0",
  reviews: "0",
  recs: "0",
  clients: "0",
};

const PUBLIC_PROFILE_PATH_PREFIX = "/";
const SEARCHABLE_SERVICE_TAGS = ["Life Insurance", "Health Insurance"];

function buildProfileUrl(profileSlug) {
  if (!profileSlug) return null;
  return `${PUBLIC_PROFILE_PATH_PREFIX}${profileSlug}`;
}

function deriveTags(services = [], achievements = []) {
  const tags = [];
  const serviceTypes = new Set(
    services.map((service) => service.service_type).filter(Boolean)
  );
  const achievementTitles = achievements
    .map((achievement) => achievement.title)
    .filter(Boolean);

  if (serviceTypes.has("Life Insurance")) tags.push("Life Insurance");
  if (serviceTypes.has("Health Insurance")) tags.push("Health Insurance");
  if (achievementTitles.some((value) => /\bMDRT\b/i.test(value))) tags.push("MDRT");
  if (achievementTitles.some((value) => /\bCOT\b/i.test(value))) tags.push("COT");
  if (achievementTitles.some((value) => /\bTOT\b/i.test(value))) tags.push("TOT");

  return tags;
}

function mapAdvisorToCard(
  profile,
  usersById,
  scoresByAdvisorId,
  servicesByAdvisorId,
  achievementsByAdvisorId
) {
  const user = usersById.get(profile.advisor_id);

  if (!user) return null;

  const score = Number(scoresByAdvisorId.get(profile.advisor_id)?.total_score ?? 0);
  const services = servicesByAdvisorId.get(profile.advisor_id) ?? [];
  const achievements = achievementsByAdvisorId.get(profile.advisor_id) ?? [];
  const effectivePlan = getEffectivePlan(
    profile.subscription_plan,
    profile.account_status,
  );
  const tags = deriveTags(services, achievements);

  if (hasFoundingAdvisorBadge(profile.subscription_plan, profile.account_status)) {
    tags.unshift("Founding Advisor");
  }

  return {
    id: profile.advisor_id,
    name: user.name,
    title: user.profession || profile.designation || "Insurance Advisor",
    location: user.city || "Location not available",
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
    scoreLabel: `${score}/100`,
    profileUrl: buildProfileUrl(profile.profile_slug),
    tags,
    serviceTypes: services
      .map((service) => service.service_type)
      .filter((serviceType) => SEARCHABLE_SERVICE_TAGS.includes(serviceType)),
    subscription_plan: effectivePlan,
    ...DEFAULT_CARD_METRICS,
  };
}

/**
 * Get saved profiles for a user with pagination
 * Returns data in AdvisorCard format ready for display
 */
export async function getSavedProfiles(supabase, userId, page = 1, limit = 10) {
  try {
    if (!userId) throw new Error("User ID is required");

    const validPage = Math.max(1, parseInt(page) || 1);
    const validLimit = Math.min(50, Math.max(1, parseInt(limit) || 10));
    const offset = (validPage - 1) * validLimit;

    // Get total count
    const { count, error: countError } = await supabase
      .from("saved_profiles")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (countError) throw countError;

    // Get saved profile IDs with advisor details
    const { data: savedProfiles, error: savedError } = await supabase
      .from("saved_profiles")
      .select(
        `
        id,
        advisor_profile_id,
        created_at,
        advisor_profiles!inner (
          id,
          advisor_id,
          profile_slug,
          designation,
          subscription_plan,
          account_status
        )
      `
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + validLimit - 1);

    if (savedError) throw savedError;

    if (!savedProfiles?.length) {
      return {
        data: [],
        pagination: {
          currentPage: validPage,
          pageSize: validLimit,
          totalCount: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
        error: null,
      };
    }

    const advisorIds = savedProfiles.map((sp) => sp.advisor_profiles.advisor_id);

    // Fetch all related data in parallel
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
          .select("advisor_id, title, achievement_year")
          .in("advisor_id", advisorIds),
      ]);

    if (usersResult.error) throw new Error(`Failed to load users: ${usersResult.error.message}`);
    if (scoresResult.error) throw new Error(`Failed to load scores: ${scoresResult.error.message}`);
    if (servicesResult.error) throw new Error(`Failed to load services: ${servicesResult.error.message}`);
    if (achievementsResult.error) throw new Error(`Failed to load achievements: ${achievementsResult.error.message}`);

    // Build efficient lookup maps
    const usersById = new Map((usersResult.data ?? []).map((user) => [user.id, user]));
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

    // Map saved profiles to AdvisorCard format
    const advisorCards = savedProfiles
      .map((savedProfile) =>
        mapAdvisorToCard(
          savedProfile.advisor_profiles,
          usersById,
          scoresByAdvisorId,
          servicesByAdvisorId,
          achievementsByAdvisorId
        )
      )
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    const totalPages = Math.ceil((count || 0) / validLimit);

    return {
      data: advisorCards,
      pagination: {
        currentPage: validPage,
        pageSize: validLimit,
        totalCount: count || 0,
        totalPages,
        hasNextPage: validPage < totalPages,
        hasPreviousPage: validPage > 1,
      },
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      pagination: null,
      error: error.message || "Failed to fetch saved profiles",
    };
  }
}

/**
 * Check if an advisor profile is saved by a user
 * @param {Object} supabase - Supabase client instance
 * @param {string} userId - User ID
 * @param {string} advisorProfileId - Advisor Profile ID
 * @returns {Object} - { isSaved, savedProfileId, error }
 */
export async function checkIfProfileSaved(supabase, userId, advisorProfileId) {
  try {
    if (!userId || !advisorProfileId) {
      throw new Error("User ID and Advisor Profile ID are required");
    }

    const { data, error } = await supabase
      .from("saved_profiles")
      .select("id")
      .eq("user_id", userId)
      .eq("advisor_profile_id", advisorProfileId)
      .maybeSingle();

    if (error) throw error;

    return {
      isSaved: !!data,
      savedProfileId: data?.id || null,
      error: null,
    };
  } catch (error) {
    return {
      isSaved: false,
      savedProfileId: null,
      error: error.message || "Failed to check save status",
    };
  }
}

/**
 * Get multiple advisor profiles' save status for a user
 * @param {Object} supabase - Supabase client instance
 * @param {string} userId - User ID
 * @param {string[]} advisorProfileIds - Array of Advisor Profile IDs
 * @returns {Object} - { savedProfiles, error }
 */
export async function checkMultipleProfilesSaved(
  supabase,
  userId,
  advisorProfileIds
) {
  try {
    if (!userId || !Array.isArray(advisorProfileIds) || advisorProfileIds.length === 0) {
      throw new Error("User ID and array of Advisor Profile IDs are required");
    }

    const { data, error } = await supabase
      .from("saved_profiles")
      .select("advisor_profile_id, id")
      .eq("user_id", userId)
      .in("advisor_profile_id", advisorProfileIds);

    if (error) throw error;

    const savedMap = (data || []).reduce((acc, item) => {
      acc[item.advisor_profile_id] = item.id;
      return acc;
    }, {});

    return {
      savedProfiles: savedMap,
      error: null,
    };
  } catch (error) {
    return {
      savedProfiles: {},
      error: error.message || "Failed to check save status",
    };
  }
}

/**
 * Save an advisor profile for a user
 */
export async function saveAdvisorProfile(supabase, userId, advisorProfileId) {
  try {
    if (!userId || !advisorProfileId) {
      throw new Error("User ID and Advisor Profile ID are required");
    }

    // Check if profile is already saved
    const { data: existing, error: checkError } = await supabase
      .from("saved_profiles")
      .select("id")
      .eq("user_id", userId)
      .eq("advisor_profile_id", advisorProfileId)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      return {
        data: existing,
        error: null,
        message: "Profile already saved",
        isNew: false,
      };
    }

    // Insert new saved profile
    const { data, error } = await supabase
      .from("saved_profiles")
      .insert({
        user_id: userId,
        advisor_profile_id: advisorProfileId,
      })
      .select("*")
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      message: "Profile saved successfully",
      isNew: true,
    };
  } catch (error) {
    return {
      data: null,
      error: error.message || "Failed to save profile",
    };
  }
}

/**
 * Remove a saved advisor profile
 */
export async function removeSavedProfile(supabase, userId, advisorProfileId) {
  try {
    if (!userId || !advisorProfileId) {
      throw new Error("User ID and Advisor Profile ID are required");
    }

    const { data, error } = await supabase
      .from("saved_profiles")
      .delete()
      .eq("user_id", userId)
      .eq("advisor_profile_id", advisorProfileId)
      .select("*")
      .single();

    if (error) throw error;

    return {
      data,
      error: null,
      message: "Profile removed successfully",
    };
  } catch (error) {
    return {
      data: null,
      error: error.message || "Failed to remove profile",
    };
  }
}
