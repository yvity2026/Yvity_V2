export default function LatestAchievementCard({ data }) {
  return (
    <div className="flex flex-col h-full rounded-2xl border border-[#E2E2E2] bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-default">
      
      {/* Top Gray Section with Centered Icon */}
      <div className="bg-[#F4F5F7] h-[110px] sm:h-[130px] flex items-center justify-center border-b border-[#E2E2E2]">
        <span className="text-4xl sm:text-5xl drop-shadow-sm">
          {data?.icon || "🏆"}
        </span>
      </div>

      {/* Bottom White Section with Details */}
      <div className="p-3 sm:p-4 flex flex-col gap-1 bg-white">
        <h4 className="text-[13px] sm:text-[15px] font-bold text-gray-900 font-poppins leading-tight truncate">
          {data?.title}
        </h4>
        <p className="text-[11px] sm:text-[13px] text-[#6B7280] font-medium">
          {data?.achievement_year || data?.highlightText || "2023"}
        </p>
      </div>
      
    </div>
  );
}