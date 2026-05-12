const PLAN_RANK = {
  free: 0,
  silver: 1,
  gold: 2,
};

export const DISPLAY_PLAN_PRICES = {
  free: 0,
  silver: 999,
  gold: 2999,
};

export const TEST_PLAN_AMOUNTS_PAISE = {
  silver: 100,
  gold: 200,
};

function normalizePlan(plan) {
  return String(plan || "free").trim().toLowerCase();
}

function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function addYears(date, years) {
  const next = new Date(date);
  next.setFullYear(next.getFullYear() + years);
  return next;
}

export function getSubscriptionSnapshot(profile, nowInput = new Date()) {
  const now = toDate(nowInput) || new Date();
  const storedPlan = normalizePlan(profile?.subscription_plan);
  const activatedAt = toDate(profile?.subscription_activated_at);
  const expiresAt = toDate(profile?.subscription_expires_at);
  const isPaidPlan = storedPlan === "silver" || storedPlan === "gold";
  const isExpired = Boolean(expiresAt && expiresAt <= now);
  const effectivePlan = isPaidPlan && !isExpired ? storedPlan : "free";
  const sixMonthCutoff = activatedAt ? addMonths(activatedAt, 6) : null;
  const expiryDate = expiresAt || (activatedAt ? addYears(activatedAt, 1) : null);
  const isWithinFirstSixMonths = Boolean(
    effectivePlan !== "free" && activatedAt && sixMonthCutoff && now < sixMonthCutoff,
  );
  const isWithinBlockedWindow = Boolean(
    effectivePlan !== "free" &&
      sixMonthCutoff &&
      expiryDate &&
      now >= sixMonthCutoff &&
      now < expiryDate,
  );

  return {
    storedPlan,
    effectivePlan,
    activatedAt,
    expiresAt: expiryDate,
    isExpired,
    isPaidPlan,
    isWithinFirstSixMonths,
    isWithinBlockedWindow,
  };
}

export function getUpgradeAmountPaise(fromPlan, toPlan) {
  const normalizedFrom = normalizePlan(fromPlan);
  const normalizedTo = normalizePlan(toPlan);
  const toAmount = TEST_PLAN_AMOUNTS_PAISE[normalizedTo] || 0;

  if (normalizedFrom === "silver" && normalizedTo === "gold") {
    return TEST_PLAN_AMOUNTS_PAISE.gold - TEST_PLAN_AMOUNTS_PAISE.silver;
  }

  return toAmount;
}

export function evaluatePlanChange(profile, targetPlanInput, nowInput = new Date()) {
  const targetPlan = normalizePlan(targetPlanInput);
  const snapshot = getSubscriptionSnapshot(profile, nowInput);
  const currentPlan = snapshot.effectivePlan;

  if (!PLAN_RANK.hasOwnProperty(targetPlan)) {
    return { allowed: false, reason: "invalid_plan", snapshot, targetPlan };
  }

  if (targetPlan === currentPlan) {
    return { allowed: false, reason: "already_on_plan", snapshot, targetPlan };
  }

  if (snapshot.effectivePlan === "gold") {
    return { allowed: false, reason: "gold_locked", snapshot, targetPlan };
  }

  if (snapshot.isWithinBlockedWindow) {
    return { allowed: false, reason: "change_window_closed", snapshot, targetPlan };
  }

  if (PLAN_RANK[targetPlan] < PLAN_RANK[currentPlan]) {
    return { allowed: false, reason: "downgrade_blocked", snapshot, targetPlan };
  }

  if (snapshot.effectivePlan === "silver" && targetPlan !== "gold") {
    return { allowed: false, reason: "silver_only_upgrade_to_gold", snapshot, targetPlan };
  }

  if (snapshot.effectivePlan === "free" && targetPlan === "free") {
    return { allowed: false, reason: "already_on_plan", snapshot, targetPlan };
  }

  return {
    allowed: true,
    reason: "allowed",
    snapshot,
    targetPlan,
    payablePaise: targetPlan === "free"
      ? 0
      : getUpgradeAmountPaise(snapshot.effectivePlan, targetPlan),
    preserveBillingCycle:
      snapshot.effectivePlan === "silver" &&
      targetPlan === "gold" &&
      snapshot.isWithinFirstSixMonths,
  };
}

export function getPlanChangeMessage(reason) {
  switch (reason) {
    case "already_on_plan":
      return "You are already on this plan";
    case "gold_locked":
      return "Gold is your highest plan. No further plan changes are available.";
    case "change_window_closed":
      return "Plan changes are only allowed in the first 6 months of your active paid plan.";
    case "downgrade_blocked":
      return "Downgrades are not allowed while your paid plan is active.";
    case "silver_only_upgrade_to_gold":
      return "Silver plan can only be upgraded to Gold during the allowed window.";
    case "invalid_plan":
      return "Invalid plan selected.";
    default:
      return "This plan change is not allowed right now.";
  }
}

export function formatPlanLabel(plan) {
  const normalized = normalizePlan(plan);
  return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : "Free";
}
