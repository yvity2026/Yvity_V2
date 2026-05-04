export default function BonusBanners({ hasRecommendationBonus = false }) {
  return (
    <div className="space-y-3">
      <div className="bg-[#EAEFE8] border border-[#D1E5D8] rounded-xl p-4 flex items-start sm:items-center gap-4">
        <div className="flex-shrink-0">🌟</div>
        <div>
          <h4 className="text-[clamp(12px,1.5vw,16px)] font-bold text-[#065F46]">
            {hasRecommendationBonus
              ? "Recommendation Bonus Unlocked!"
              : "Recommendation Bonus Locked"}
          </h4>
          <p className="text-[clamp(10px,1vw,14px)] text-[#0A4A4A] font-medium mt-0.5">
            {hasRecommendationBonus
              ? "You reached 7 recommendations, so the final +1 bonus point is active on your YVITY Score."
              : "Reach 7 recommendations to unlock the final +1 bonus point on your YVITY Score."}
          </p>
        </div>
      </div>

      <div className="bg-[#D3EFF0] border border-[#B2DFDB] rounded-xl p-4 flex items-start sm:items-center gap-4">
        <div className="text-2xl flex-shrink-0">💡</div>
        <p className="text-[clamp(10px,1vw,14px)] text-[#0A4A4A] font-medium leading-relaxed">
          Each recommendation = 2 pts towards YVITY Score, up to 14 pts. When
          you reach 7 recommendations, you unlock the final +1 point for a
          total of 15.
        </p>
      </div>
    </div>
  );
}
