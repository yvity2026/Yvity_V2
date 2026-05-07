export function normalizePlan(value) {
  return String(value || "free").trim().toLowerCase();
}

export function normalizeAccountStatus(value) {
  return String(value || "active").trim().toLowerCase();
}

export function getEffectivePlan(subscriptionPlan, accountStatus) {
  const plan = normalizePlan(subscriptionPlan);
  const status = normalizeAccountStatus(accountStatus);

  if (status === "active" && (plan === "silver" || plan === "gold")) {
    return plan;
  }

  return "free";
}

export function hasGoldPlan(subscriptionPlan, accountStatus) {
  return getEffectivePlan(subscriptionPlan, accountStatus) === "gold";
}

export function hasQrDownloadAccess(subscriptionPlan, accountStatus) {
  return hasGoldPlan(subscriptionPlan, accountStatus);
}

export function hasFoundingAdvisorBadge(subscriptionPlan, accountStatus) {
  return hasGoldPlan(subscriptionPlan, accountStatus);
}

export function hasVerifiedTick(subscriptionPlan, accountStatus) {
  return hasGoldPlan(subscriptionPlan, accountStatus);
}
