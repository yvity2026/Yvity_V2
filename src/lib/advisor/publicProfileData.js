import { resolvePublicAdvisorProfile } from "@/lib/advisor/resolvePublicAdvisorId";
import { getEffectivePlan } from "@/lib/advisor/planFeatures";
import { calculateTotalClients } from "@/lib/advisor/publicMetrics";

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function pickSingleRecord(value) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

function parseRoles(user) {
  if (Array.isArray(user?.roles)) {
    return user.roles;
  }

  if (typeof user?.roles === "string") {
    try {
      const parsedRoles = JSON.parse(user.roles);
      return Array.isArray(parsedRoles) ? parsedRoles : [];
    } catch {
      return [];
    }
  }

  return [];
}

function normalizeTestimonial(testimonial) {
  return {
    ...testimonial,
    testimonial_type: testimonial?.testimonial_type || testimonial?.type || "text",
    testimonial_rating:
      testimonial?.testimonial_rating ?? testimonial?.rating ?? 0,
  };
}

async function loadPublicAdvisorContext(supabase, advisorKey) {
  const resolvedProfile = await resolvePublicAdvisorProfile(supabase, advisorKey);

  if (!resolvedProfile) {
    throw createHttpError(404, "Advisor not found");
  }

  if (!resolvedProfile.profile?.ispublic_profile) {
    throw createHttpError(403, "Advisor profile is private");
  }

  const { advisorId } = resolvedProfile;
  const { data: userRecord, error: userError } = await supabase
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
    .eq("id", advisorId)
    .maybeSingle();

  if (userError) {
    throw createHttpError(500, userError.message || "Failed to load advisor");
  }

  if (!userRecord || !parseRoles(userRecord).includes("advisor")) {
    throw createHttpError(404, "Advisor not found");
  }

  const profile = pickSingleRecord(userRecord.advisor_profiles);
  const effectivePlan = getEffectivePlan(
    profile?.subscription_plan,
    profile?.account_status,
  );

  return {
    advisorId,
    effectivePlan,
    profile,
    resolvedProfile,
    userRecord,
  };
}

async function recalculateAdvisorScore(supabase, advisorId) {
  const { error } = await supabase.rpc("recalculate_advisor_score", {
    p_advisor: advisorId,
  });

  if (error) {
    console.error("Failed to recalculate advisor score:", error);
  }
}

async function fetchFreshAdvisorScore(supabase, advisorId) {
  const { data, error } = await supabase
    .from("advisor_scores")
    .select("total_score")
    .eq("advisor_id", advisorId)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch fresh advisor score:", error);
    return 0;
  }

  return data?.total_score ?? 0;
}

async function buildProfileSummary(supabase, advisorId, profileId, effectivePlan) {
  const [
    testimonialCountResult,
    recommendationCountResult,
    servicesResult,
    viewCountResult,
    shareCountResult,
  ] = await Promise.all([
    supabase
      .from("advisor_testimonials")
      .select("id", { count: "exact", head: true })
      .eq("advisor_id", advisorId),
    supabase
      .from("advisor_recommendations")
      .select("status")
      .eq("advisor_id", advisorId),
    supabase
      .from("advisor_services")
      .select("no_of_clients")
      .eq("advisor_id", advisorId),
    profileId
      ? supabase
          .from("advisor_profile_stats")
          .select("id", { count: "exact", head: true })
          .eq("profile_id", profileId)
          .eq("stats_type", "view")
      : Promise.resolve({ count: 0, error: null }),
    supabase
      .from("advisor_share_events")
      .select("id", { count: "exact", head: true })
      .eq("advisor_id", advisorId),
  ]);

  return {
    testimonials: testimonialCountResult.count ?? 0,
    recommendations:
      effectivePlan === "free"
        ? 0
        : (recommendationCountResult.data ?? []).length,
    profile_shares: shareCountResult.count ?? 0,
    profile_views: viewCountResult.count ?? 0,
    clients: calculateTotalClients(servicesResult.data ?? []),
  };
}

function shapePublicAdvisorResponse(userRecord, profile, score, profileSummary) {
  return {
    ...userRecord,
    advisor_score: {
      total: score,
      max: 100,
    },
    profile_summary: {
      ...profileSummary,
      member_since_year: userRecord?.created_at?.slice(0, 4) || "",
    },
    advisor_profiles: profile
      ? {
          ...profile,
          is_verified: profile.profile_status || false,
        }
      : null,
  };
}

async function fetchPublicTestimonials(supabase, advisorId, effectivePlan) {
  const allowedTypes =
    effectivePlan === "gold"
      ? ["text", "audio", "video"]
      : effectivePlan === "silver"
        ? ["text", "audio"]
        : ["text"];

  const typeFilter = allowedTypes.join(",");
  const { data, error } = await supabase
    .from("advisor_testimonials")
    .select("*")
    .eq("advisor_id", advisorId)
    .or(`testimonial_type.in.(${typeFilter}),type.in.(${typeFilter})`)
    .order("created_at", { ascending: false });

  if (error) {
    throw createHttpError(
      500,
      error.message || "Failed to load advisor testimonials",
    );
  }

  return (data ?? []).map(normalizeTestimonial);
}

export async function getPublicAdvisorProfileData(supabase, advisorKey) {
  const context = await loadPublicAdvisorContext(supabase, advisorKey);

  await recalculateAdvisorScore(supabase, context.advisorId);

  const [freshScore, profileSummary] = await Promise.all([
    fetchFreshAdvisorScore(supabase, context.advisorId),
    buildProfileSummary(
      supabase,
      context.advisorId,
      context.profile?.id,
      context.effectivePlan,
    ),
  ]);

  return shapePublicAdvisorResponse(
    context.userRecord,
    context.profile,
    freshScore,
    profileSummary,
  );
}

export async function getPublicAdvisorPdfData(supabase, advisorKey) {
  const context = await loadPublicAdvisorContext(supabase, advisorKey);

  await recalculateAdvisorScore(supabase, context.advisorId);

  const [
    freshScore,
    profileSummary,
    servicesResult,
    achievementsResult,
    galleryResult,
    journeyResult,
    testimonials,
  ] = await Promise.all([
    fetchFreshAdvisorScore(supabase, context.advisorId),
    buildProfileSummary(
      supabase,
      context.advisorId,
      context.profile?.id,
      context.effectivePlan,
    ),
    context.profile?.ispublic_services
      ? supabase
          .from("advisor_services")
          .select("*")
          .eq("advisor_id", context.advisorId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    context.profile?.ispublic_achievements
      ? supabase
          .from("advisor_achievements")
          .select("*")
          .eq("advisor_id", context.advisorId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    context.profile?.ispublic_gallery
      ? supabase
          .from("advisor_gallery")
          .select("*")
          .eq("advisor_id", context.advisorId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    context.profile?.ispublic_professional
      ? supabase
          .from("advisor_journey")
          .select("*")
          .eq("user_id", context.advisorId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    context.profile?.ispublic_testimonials
      ? fetchPublicTestimonials(
          supabase,
          context.advisorId,
          context.effectivePlan,
        )
      : Promise.resolve([]),
  ]);

  if (servicesResult.error) {
    throw createHttpError(
      500,
      servicesResult.error.message || "Failed to load advisor services",
    );
  }

  if (achievementsResult.error) {
    throw createHttpError(
      500,
      achievementsResult.error.message || "Failed to load advisor achievements",
    );
  }

  if (galleryResult.error) {
    throw createHttpError(
      500,
      galleryResult.error.message || "Failed to load advisor gallery",
    );
  }

  if (journeyResult.error) {
    throw createHttpError(
      500,
      journeyResult.error.message || "Failed to load advisor journey",
    );
  }

  return {
    effectivePlan: context.effectivePlan,
    profile: shapePublicAdvisorResponse(
      context.userRecord,
      context.profile,
      freshScore,
      profileSummary,
    ),
    publicData: {
      achievements: achievementsResult.data ?? [],
      gallery: galleryResult.data ?? [],
      journey: journeyResult.data ?? [],
      services: servicesResult.data ?? [],
      testimonials,
    },
  };
}
