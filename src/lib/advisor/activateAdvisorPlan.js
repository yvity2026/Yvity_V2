function normalizeRoles(roles) {
  if (Array.isArray(roles)) return roles;

  if (typeof roles === "string") {
    try {
      const parsedRoles = JSON.parse(roles);
      return Array.isArray(parsedRoles) ? parsedRoles : ["customer"];
    } catch {
      return ["customer"];
    }
  }

  return ["customer"];
}

function getPlanExpiry(plan, activatedAt) {
  if (plan === "free") return null;

  const expiry = new Date(activatedAt);
  expiry.setFullYear(expiry.getFullYear() + 1);
  return expiry.toISOString();
}

export async function activateAdvisorPlan(supabase, userId, plan, roles = []) {
  const activatedAt = new Date().toISOString();
  const normalizedRoles = normalizeRoles(roles);
  const extraRoles = normalizedRoles.filter(
    (role, index) =>
      role !== "customer" &&
      role !== "advisor" &&
      normalizedRoles.indexOf(role) === index,
  );
  const nextRoles = ["customer", "advisor", ...extraRoles];

  const { data: profile, error: profileFetchError } = await supabase
    .from("advisor_profiles")
    .select("id")
    .eq("advisor_id", userId)
    .maybeSingle();

  if (profileFetchError) {
    return { error: profileFetchError };
  }

  if (!profile) {
    return { error: new Error("Advisor profile not found") };
  }

  const { data: updatedProfile, error: profileUpdateError } = await supabase
    .from("advisor_profiles")
    .update({
      subscription_plan: plan,
      subscription_activated_at: activatedAt,
      subscription_expires_at: getPlanExpiry(plan, activatedAt),
      profile_status: true,
      account_status: "active",
      plan_active: true,
      updated_at: activatedAt,
    })
    .eq("advisor_id", userId)
    .select("id, profile_status, account_status, subscription_plan, plan_active")
    .maybeSingle();

  if (profileUpdateError) {
    return { error: profileUpdateError };
  }

  if (!updatedProfile) {
    return {
      error: new Error(
        "Advisor profile activation update did not return a row",
      ),
    };
  }

  const { data: updatedUser, error: userUpdateError } = await supabase
    .from("users")
    .update({
      roles: nextRoles,
      account_status: "active",
      is_active: true,
      account_status_updated_at: activatedAt,
      account_status_reason: null,
    })
    .eq("id", userId)
    .select("id, roles, account_status, is_active")
    .maybeSingle();

  if (userUpdateError) {
    return { error: userUpdateError };
  }

  if (!updatedUser) {
    return { error: new Error("User activation update did not return a row") };
  }

  return {
    data: {
      roles: nextRoles,
      plan,
      profile: updatedProfile,
      user: updatedUser,
    },
  };
}
