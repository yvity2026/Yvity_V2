export const DEFAULT_RECOMMENDATION_POINTS = 2;
export const MAX_RECOMMENDATION_BASE_POINTS = 14;
export const MAX_RECOMMENDATION_POINTS = 15;
export const RECOMMENDATION_BONUS_THRESHOLD = 7;

export function getRecommendationBasePoints(recommendationCount = 0) {
  return Math.min(
    Math.max(Number(recommendationCount) || 0, 0) * DEFAULT_RECOMMENDATION_POINTS,
    MAX_RECOMMENDATION_BASE_POINTS,
  );
}

export function hasRecommendationBonus(recommendationCount = 0) {
  return (
    Math.max(Number(recommendationCount) || 0, 0) >=
    RECOMMENDATION_BONUS_THRESHOLD
  );
}

export function getRecommendationScore(recommendationCount = 0) {
  const basePoints = getRecommendationBasePoints(recommendationCount);
  const bonusPoints = hasRecommendationBonus(recommendationCount) ? 1 : 0;

  return Math.min(basePoints + bonusPoints, MAX_RECOMMENDATION_POINTS);
}
