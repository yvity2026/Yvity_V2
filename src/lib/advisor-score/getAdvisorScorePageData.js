import { getUser } from "@/lib/auth/Getuser";
import { recordAdvisorLoginActivity } from "@/lib/advisor-score/recordAdvisorLoginActivity";
import {
  MAX_RECOMMENDATION_BASE_POINTS,
  RECOMMENDATION_BONUS_THRESHOLD,
  getRecommendationBasePoints,
  hasRecommendationBonus,
} from "@/lib/advisor-score/recommendationScoring";
import { createAdminClient } from "@/lib/supabase/server";
import { ValidateUser } from "../auth/ValidateUser";

const SCORE_LIMITS = {
  total: 100,
  identity: 30,
  visibility: 30,
  trust: 40,
  selfie: 10,
  mobile: 5,
  irda: 5,
  introVideo: 10,
  publicProfile: 10,
  selfShare: 5,
  clientShare: 5,
  profileStrength: 5,
  loginActivity: 5,
  testimonials: 15,
  recommendations: 15,
  achievements: 10,
  textTestimonials: 2,
  audioTestimonials: 4,
  videoTestimonials: 9,
};

function createEmptyState() {
  return {
    isAuthenticated: false,
    advisor: null,
    profile: null,
    refreshedAt: null,
    score: {
      total: 0,
      max: SCORE_LIMITS.total,
      identity: 0,
      visibility: 0,
      trust: 0,
    },
    identity: {
      total: 0,
      max: SCORE_LIMITS.identity,
      selfie: 0,
      mobile: 0,
      irda: 0,
      introVideo: 0,
      missingIntroVideoPoints: SCORE_LIMITS.introVideo,
      introVideoUpgradeRequired: false,
      irdaUpgradeRequired: false,
      irdaPendingVerification: false,
    },
    visibility: {
      total: 0,
      max: SCORE_LIMITS.visibility,
      publicProfile: 0,
      selfShare: 0,
      selfShareCount: 0,
      remainingSelfShares: 25,
      clientShare: 0,
      clientShareCount: 0,
      remainingClientShares: 5,
      profileStrength: 0,
      loginActivity: 0,
      activeDays: 0,
      profileStrengthChecks: [],
    },
    trust: {
      total: 0,
      max: SCORE_LIMITS.trust,
      testimonials: 0,
      recommendations: 0,
      achievements: 0,
      testimonialBreakdown: {
        text: { count: 0, points: 0, max: SCORE_LIMITS.textTestimonials },
        audio: { count: 0, points: 0, max: SCORE_LIMITS.audioTestimonials },
        video: { count: 0, points: 0, max: SCORE_LIMITS.videoTestimonials },
      },
      recommendationCount: 0,
      recommendationBasePoints: 0,
      recommendationBonusPoints: 0,
      hasRecommendationBonus: false,
      latestAchievement: null,
    },
    improvements: [],
  };
}

function getAchievementYears(achievement) {
  const source = String(achievement?.achievement_year ?? "").trim();
  const matches = source.match(/\b(19|20)\d{2}\b/g) ?? [];
  return [...new Set(matches.map(Number))];
}

function getAchievementYear(achievement) {
  const years = getAchievementYears(achievement);
  if (years.length === 0) return 0;
  return Math.max(...years);
}

function getAchievementType(achievement) {
  const source = String(achievement?.title ?? "").toUpperCase();

  if (/\bTOT\b/.test(source)) return "TOT";
  if (/\bCOT\b/.test(source)) return "COT";
  if (/\bMDRT\b/.test(source)) return "MDRT";
  return null;
}

function getAchievementPointsByType(type) {
  if (type === "TOT") return 10;
  if (type === "COT") return 6;
  if (type === "MDRT") return 2;
  return 0;
}

function getAchievementSummary(achievements) {
  if (!Array.isArray(achievements) || achievements.length === 0) {
    return {
      availableTypes: {
        MDRT: false,
        COT: false,
        TOT: false,
      },
      points: 0,
      latest: null,
    };
  }

  const parsed = achievements
    .map((achievement) => {
      const type = getAchievementType(achievement);
      const years = getAchievementYears(achievement);
      return {
        raw: achievement,
        type,
        years,
        latestYear: years.length > 0 ? Math.max(...years) : 0,
      };
    })
    .filter((item) => item.type);

  if (parsed.length === 0) {
    return {
      availableTypes: {
        MDRT: false,
        COT: false,
        TOT: false,
      },
      points: 0,
      latest: null,
    };
  }

  const availableTypes = {
    MDRT: parsed.some((item) => item.type === "MDRT"),
    COT: parsed.some((item) => item.type === "COT"),
    TOT: parsed.some((item) => item.type === "TOT"),
  };

  const hasTot = parsed.some((item) => item.type === "TOT");
  const latest = [...parsed].sort((left, right) => {
    if (right.latestYear !== left.latestYear) {
      return right.latestYear - left.latestYear;
    }
    return (
      getAchievementPointsByType(right.type) -
      getAchievementPointsByType(left.type)
    );
  })[0];

  if (hasTot) {
    const latestTot =
      [...parsed]
        .filter((item) => item.type === "TOT")
        .sort((left, right) => right.latestYear - left.latestYear)[0] ?? latest;

    return {
      availableTypes,
      points: SCORE_LIMITS.achievements,
      latest: {
        type: latestTot.type,
        year: latestTot.latestYear,
      },
    };
  }

  const uniqueYearTypeKeys = new Set();
  let points = 0;

  for (const item of parsed) {
    const years = item.years.length > 0 ? item.years : [0];
    for (const year of years) {
      const key = `${item.type}:${year || item.raw?.id}`;
      if (uniqueYearTypeKeys.has(key)) continue;
      uniqueYearTypeKeys.add(key);
      points += getAchievementPointsByType(item.type);
    }
  }

  return {
    availableTypes,
    points: Math.min(points, SCORE_LIMITS.achievements),
    latest: {
      type: latest.type,
      year: latest.latestYear,
    },
  };
}

function buildPageData({
  advisor,
  profile,
  scoreRow,
  journeyItems,
  serviceItems,
  testimonials,
  recommendations,
  achievements,
  galleryItems,
  shareEvents,
  loginActivity,
}) {
  const normalizedSubscriptionPlan = String(
    profile?.subscription_plan || "free",
  ).toLowerCase();
  const isPaidActive =
    profile?.account_status === "active" &&
    ["silver", "gold"].includes(normalizedSubscriptionPlan);
  const effectivePlan = isPaidActive ? normalizedSubscriptionPlan : "free";
  const hasAudioTestimonialAccess =
    effectivePlan === "silver" || effectivePlan === "gold";
  const hasVideoTestimonialAccess = effectivePlan === "gold";
  const hasRecommendationAccess =
    effectivePlan === "silver" || effectivePlan === "gold";
  const hasIntroVideoAccess = effectivePlan === "gold";
  const approvedTestimonials = testimonials.filter(
    (item) => item.status === "approved"
  );
  const recommendationCount = recommendations.length;

  const textCount = approvedTestimonials.filter(
    (item) => item.testimonial_type === "text"
  ).length;
  const audioCount = approvedTestimonials.filter(
    (item) => item.testimonial_type === "audio"
  ).length;
  const videoCount = approvedTestimonials.filter(
    (item) => item.testimonial_type === "video"
  ).length;

  const textPoints = Math.min(textCount, SCORE_LIMITS.textTestimonials);
  const audioPoints = hasAudioTestimonialAccess
    ? Math.min(audioCount * 2, SCORE_LIMITS.audioTestimonials)
    : 0;
  const videoPoints = hasVideoTestimonialAccess
    ? Math.min(videoCount * 3, SCORE_LIMITS.videoTestimonials)
    : 0;

  const recommendationBasePoints = getRecommendationBasePoints(
    recommendationCount,
  );
  const recommendationBonusPoints = hasRecommendationBonus(
    recommendationCount,
  )
    ? 1
    : 0;

  const achievementSummary = getAchievementSummary(achievements);
  const latestAchievement = achievementSummary.latest;
  const achievementPoints = achievementSummary.points;
  const achievementTypes = achievementSummary.availableTypes;
  const galleryPhotoCount = galleryItems.length;

  const profileStrengthChecks = [
    {
      label: "Professional journey added",
      complete: journeyItems.length > 0,
    },
    {
      label: "Services added",
      complete: serviceItems.length > 0,
    },
    {
      label: "Achievements added",
      complete: achievements.length > 0,
    },
    {
      label: "Testimonials received",
      complete: approvedTestimonials.length > 0,
    },
    {
      label: "Gallery photos added",
      complete: galleryPhotoCount > 0,
    },
  ];

  const hasIrdaCertificate = Boolean(
    typeof profile?.iridai_certificate_url === "string"
      ? profile.iridai_certificate_url.trim()
      : profile?.iridai_certificate_url
  );
  const calculatedIdentity = {
    selfie: advisor?.selfie_url ? SCORE_LIMITS.selfie : 0,
    mobile:
      (advisor?.mobile_verified ? 3 : 0) + (advisor?.email_verified ? 2 : 0),
    irda:
      hasIrdaCertificate && isPaidActive ? SCORE_LIMITS.irda : 0,
    introVideo:
      hasIntroVideoAccess &&
      typeof profile?.intro_url === "string" &&
      profile.intro_url.trim()
        ? SCORE_LIMITS.introVideo
        : 0,
  };

  const rawSelfShareCount = shareEvents.filter(
    (item) => item.share_type === "self"
  ).length;
  const rawClientShareCount = shareEvents.filter(
    (item) => item.share_type === "client"
  ).length;
  const calculatedSelfShareCount = Math.max(
    rawSelfShareCount,
    (scoreRow?.self_share_pts ?? 0) * 5
  );
  const calculatedClientShareCount = Math.max(
    rawClientShareCount,
    scoreRow?.client_share_pts ?? 0
  );

  const calculatedVisibility = {
    publicProfile: profile?.ispublic_profile ? SCORE_LIMITS.publicProfile : 0,
    selfShare: Math.min(
      Math.floor(calculatedSelfShareCount / 5),
      SCORE_LIMITS.selfShare
    ),
    clientShare: Math.min(
      calculatedClientShareCount,
      SCORE_LIMITS.clientShare
    ),
    profileStrength: profileStrengthChecks.filter((item) => item.complete).length,
    loginActivity: Math.min(loginActivity.length, SCORE_LIMITS.loginActivity),
  };

  const calculatedTrust = {
    testimonials: textPoints + audioPoints + videoPoints,
    recommendations: hasRecommendationAccess
      ? Math.min(
          recommendationBasePoints + recommendationBonusPoints,
          SCORE_LIMITS.recommendations
        )
      : 0,
    achievements: achievementPoints,
  };

  const identitySelfie = scoreRow?.selfie_pts ?? calculatedIdentity.selfie;
  const identityMobile =
    scoreRow?.mobile_pts != null || scoreRow?.email_pts != null
      ? (scoreRow?.mobile_pts ?? 0) + (scoreRow?.email_pts ?? 0)
      : calculatedIdentity.mobile;
  const identityIrda = scoreRow?.irda_pts ?? calculatedIdentity.irda;
  const identityIntroVideo =
    scoreRow?.intro_video_pts ?? calculatedIdentity.introVideo;
  const irdaUpgradeRequired =
    hasIrdaCertificate &&
    identityIrda === 0 &&
    normalizedSubscriptionPlan === "free";
  const introVideoUpgradeRequired =
    !hasIntroVideoAccess && identityIntroVideo === 0;

  const identity = {
    total:
      scoreRow?.identity_total ??
      (identitySelfie + identityMobile + identityIrda + identityIntroVideo),
    max: SCORE_LIMITS.identity,
    selfie: identitySelfie,
    mobile: identityMobile,
    irda: identityIrda,
    introVideo: identityIntroVideo,
    missingIntroVideoPoints: Math.max(
      SCORE_LIMITS.introVideo - identityIntroVideo,
      0
    ),
    introVideoUpgradeRequired,
    irdaUpgradeRequired,
    irdaPendingVerification:
      hasIrdaCertificate && identityIrda === 0 && !irdaUpgradeRequired,
  };

  const visibilityPublicProfile = calculatedVisibility.publicProfile;
  const visibilitySelfShare =
    scoreRow?.self_share_pts ?? calculatedVisibility.selfShare;
  const visibilityClientShare =
    scoreRow?.client_share_pts ?? calculatedVisibility.clientShare;
  const visibilityProfileStrength =
    scoreRow?.profile_strength_pts ?? calculatedVisibility.profileStrength;
  const visibilityLoginActivity =
    scoreRow?.login_activity_pts ?? calculatedVisibility.loginActivity;
  const selfShareCount = calculatedSelfShareCount;
  const clientShareCount = calculatedClientShareCount;

  const visibility = {
    total:
      visibilityPublicProfile +
      visibilitySelfShare +
      visibilityClientShare +
      visibilityProfileStrength +
      visibilityLoginActivity,
    max: SCORE_LIMITS.visibility,
    publicProfile: visibilityPublicProfile,
    selfShare: visibilitySelfShare,
    selfShareCount,
    remainingSelfShares: Math.max(25 - selfShareCount, 0),
    clientShare: visibilityClientShare,
    clientShareCount,
    remainingClientShares: Math.max(5 - clientShareCount, 0),
    profileStrength: visibilityProfileStrength,
    loginActivity: visibilityLoginActivity,
    activeDays: Math.max(loginActivity.length, scoreRow?.login_activity_pts ?? 0),
    profileStrengthChecks,
  };

  const trust = {
    total:
      (scoreRow?.testimonial_pts ?? calculatedTrust.testimonials) +
      (scoreRow?.recommendation_pts ?? calculatedTrust.recommendations) +
      achievementPoints,
    max: SCORE_LIMITS.trust,
    testimonials: scoreRow?.testimonial_pts ?? calculatedTrust.testimonials,
    recommendations:
      scoreRow?.recommendation_pts ?? calculatedTrust.recommendations,
    achievements: achievementPoints,
    testimonialBreakdown: {
      text: { count: textCount, points: textPoints, max: SCORE_LIMITS.textTestimonials },
      audio: { count: audioCount, points: audioPoints, max: SCORE_LIMITS.audioTestimonials },
      video: { count: videoCount, points: videoPoints, max: SCORE_LIMITS.videoTestimonials },
    },
    recommendationCount,
    recommendationBasePoints,
    recommendationBonusPoints,
    hasRecommendationBonus: recommendationBonusPoints > 0,
    achievementTypes,
    latestAchievement: latestAchievement
      ? {
          type: latestAchievement.type,
          year: latestAchievement.year,
          points: achievementPoints,
        }
      : null,
  };

  const score = {
    total: identity.total + visibility.total + trust.total,
    max: SCORE_LIMITS.total,
    identity: identity.total,
    visibility: visibility.total,
    trust: trust.total,
  };

  const improvements = [];

  if (trust.testimonialBreakdown.video.points < SCORE_LIMITS.videoTestimonials) {
    const missingPoints =
      SCORE_LIMITS.videoTestimonials - trust.testimonialBreakdown.video.points;
    if (hasVideoTestimonialAccess) {
      improvements.push({
        key: "video-testimonials",
        title: `Add ${Math.ceil(missingPoints / 3)} video testimonial${
          Math.ceil(missingPoints / 3) > 1 ? "s" : ""
        }`,
        points: missingPoints,
        cta: "Request",
      });
    }
  }

  if (
    hasRecommendationAccess &&
    trust.recommendationBasePoints < MAX_RECOMMENDATION_BASE_POINTS
  ) {
    const missingPoints =
      MAX_RECOMMENDATION_BASE_POINTS - trust.recommendationBasePoints;
    improvements.push({
      key: "recommendations",
      title: `Get ${Math.ceil(missingPoints / 2)} more recommendation${
        Math.ceil(missingPoints / 2) > 1 ? "s" : ""
      }`,
      points: missingPoints,
      cta: "Share",
    });
  }

  if (hasRecommendationAccess && !trust.hasRecommendationBonus) {
    improvements.push({
      key: "recommendation-bonus",
      title: `Reach ${RECOMMENDATION_BONUS_THRESHOLD} recommendations to unlock the final bonus point`,
      points: 1,
      cta: "Keep going",
    });
  }

  if (hasIntroVideoAccess && identity.introVideo < SCORE_LIMITS.introVideo) {
    improvements.push({
      key: "intro-video",
      title: "Add intro video to your profile",
      points: SCORE_LIMITS.introVideo - identity.introVideo,
      cta: "Add now",
    });
  }

  if (visibility.selfShare < SCORE_LIMITS.selfShare) {
    improvements.push({
      key: "self-shares",
      title: `Share profile ${visibility.remainingSelfShares} more time${
        visibility.remainingSelfShares === 1 ? "" : "s"
      }`,
      points: SCORE_LIMITS.selfShare - visibility.selfShare,
      cta: "Share",
    });
  }

  if (visibility.clientShare < SCORE_LIMITS.clientShare) {
    improvements.push({
      key: "client-shares",
      title: `Ask ${visibility.remainingClientShares} client${
        visibility.remainingClientShares === 1 ? "" : "s"
      } to share your profile`,
      points: SCORE_LIMITS.clientShare - visibility.clientShare,
      cta: "Invite",
    });
  }

  if (!visibility.publicProfile) {
    improvements.push({
      key: "public-profile",
      title: "Enable your public profile",
      points: SCORE_LIMITS.publicProfile,
      cta: "Enable",
    });
  }

  return {
    isAuthenticated: true,
    advisor,
    profile,
    refreshedAt:
      scoreRow?.updated_at ?? profile?.score_last_recalculated_at ?? null,
    score,
    identity,
    visibility,
    trust,
    improvements: improvements
      .sort((left, right) => right.points - left.points)
      .slice(0, 5),
  };
}

export async function getAdvisorScorePageData() {
  const sessionUser = await ValidateUser();
  const sessionDeviceToken = sessionUser?.device_tokens?.[0]?.token;

  if (!sessionUser?.id && !sessionDeviceToken) {
    return createEmptyState();
  }

  const supabase = createAdminClient();

  let advisorQuery = supabase
    .from("users")
    .select("id,name,roles,mobile_verified,email_verified,selfie_url");

  if (sessionUser?.id) {
    advisorQuery = advisorQuery.eq("id", sessionUser.id);
  } else {
    advisorQuery = advisorQuery.filter(
      "device_tokens",
      "cs",
      JSON.stringify([{ token: sessionDeviceToken }])
    );
  }

  const { data: advisor, error: advisorError } = await advisorQuery.maybeSingle();

  if (advisorError || !advisor || !advisor.roles?.includes("advisor")) {
    return createEmptyState();
  }

  await recordAdvisorLoginActivity(supabase, advisor);

  const { data: profile, error: profileError } = await supabase
    .from("advisor_profiles")
    .select(
      "id,advisor_id,intro_url,iridai_certificate_url,profile_status,ispublic_profile,subscription_plan,account_status,score_last_recalculated_at"
    )
    .eq("advisor_id", advisor.id)
    .maybeSingle();

  if (profileError) {
    console.error("Failed to fetch advisor profile for score page:", profileError);
  }

  await supabase.rpc("recalculate_advisor_score", {
    p_advisor: advisor.id,
  });

  const sinceDate = new Date();
  sinceDate.setDate(1);

  const [
    scoreResult,
    journeyResult,
    servicesResult,
    testimonialsResult,
    recommendationsResult,
    achievementsResult,
    galleryResult,
    shareEventsResult,
    loginActivityResult,
  ] = await Promise.all([
    supabase
      .from("advisor_scores")
      .select("*")
      .eq("advisor_id", advisor.id)
      .maybeSingle(),
    supabase
      .from("advisor_journey")
      .select("id")
      .eq("user_id", advisor.id),
    supabase
      .from("advisor_services")
      .select("id")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_testimonials")
      .select("testimonial_type,status,created_at")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_recommendations")
      .select("status,created_at,points")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_achievements")
      .select("*")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_gallery")
      .select("id")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_share_events")
      .select("share_type,created_at")
      .eq("advisor_id", advisor.id),
    supabase
      .from("advisor_login_activity")
      .select("login_date")
      .eq("advisor_id", advisor.id)
      .gte("login_date", sinceDate.toISOString().slice(0, 10)),
  ]);

  return buildPageData({
    advisor,
    profile,
    scoreRow: scoreResult.data ?? null,
    journeyItems: journeyResult.data ?? [],
    serviceItems: servicesResult.data ?? [],
    testimonials: testimonialsResult.data ?? [],
    recommendations: recommendationsResult.data ?? [],
    achievements: achievementsResult.data ?? [],
    galleryItems: galleryResult.data ?? [],
    shareEvents: shareEventsResult.data ?? [],
    loginActivity: loginActivityResult.data ?? [],
  });
}
