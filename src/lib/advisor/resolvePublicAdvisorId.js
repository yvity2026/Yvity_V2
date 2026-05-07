import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuidLike(value) {
  return UUID_PATTERN.test(String(value || "").trim());
}

export async function resolvePublicAdvisorId(supabase, advisorKey) {
  const normalizedKey = String(advisorKey || "").trim();

  if (!normalizedKey) {
    return null;
  }

  if (isUuidLike(normalizedKey)) {
    return normalizedKey;
  }

  const { data: profileMatch, error: profileError } = await supabase
    .from("advisor_profiles")
    .select("advisor_id, profile_slug")
    .eq("profile_slug", normalizedKey.toLowerCase())
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  if (profileMatch?.advisor_id) {
    return profileMatch.advisor_id;
  }

  const { data: users, error: usersError } = await supabase
    .from("users")
    .select(`
      id,
      name,
      roles,
      advisor_profiles (
        profile_slug
      )
    `)
    .filter("roles", "cs", JSON.stringify(["advisor"]))
    .limit(1000);

  if (usersError) {
    throw usersError;
  }

  const matchedAdvisor = (users || []).find((user) => {
    let roles = user?.roles;

    if (typeof roles === "string") {
      try {
        roles = JSON.parse(roles);
      } catch {
        roles = [];
      }
    }

    if (!Array.isArray(roles) || !roles.includes("advisor")) {
      return false;
    }

    const profile = Array.isArray(user.advisor_profiles)
      ? user.advisor_profiles[0]
      : user.advisor_profiles;

    return (
      resolveAdvisorProfileSlug(profile?.profile_slug, user?.name) ===
      normalizedKey.toLowerCase()
    );
  });

  return matchedAdvisor?.id || null;
}

export async function resolvePublicAdvisorProfile(supabase, advisorKey) {
  const advisorId = await resolvePublicAdvisorId(supabase, advisorKey);

  if (!advisorId) {
    return null;
  }

  const { data: profile, error } = await supabase
    .from("advisor_profiles")
    .select(`
      id,
      advisor_id,
      profile_slug,
      ispublic_profile,
      ispublic_professional,
      ispublic_services,
      ispublic_achievements,
      ispublic_gallery,
      ispublic_testimonials,
      subscription_plan,
      account_status
    `)
    .eq("advisor_id", advisorId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!profile) {
    return null;
  }

  return {
    advisorId,
    profile,
  };
}
