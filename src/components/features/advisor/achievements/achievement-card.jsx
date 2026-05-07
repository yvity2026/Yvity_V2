export default function AchievementCard({
  data,
  onEditClick,
  onDeleteClick,
  ShowActions,
}) {
  return (
    <div className="flex-shrink-0 flex-1 rounded-2xl border border-[#E2E2E2] flex flex-col overflow-hidden bg-white hover:shadow-sm transition-shadow h-full">
      {/* Top gray section with icon */}
      <div className="bg-[#F3F4F6] py-6 sm:py-8 flex items-center justify-center relative">
        <span className="text-4xl">
          {data?.icon || "🏆"}
        </span>
      </div>
      {/* Bottom white section with text */}
      <div className="p-4 flex flex-col gap-1 border-t border-[#E2E2E2] flex-grow">
        <p className="text-[13px] sm:text-sm font-semibold text-gray-900 font-poppins leading-tight truncate">
          {data?.title}
        </p>
        <p className="text-xs text-[#6B7280] font-medium">
          {data?.achievement_year || ""}
        </p>
        
        {ShowActions && (
          <div className="flex items-center gap-3 mt-auto pt-4">
            <button
              onClick={onEditClick}
              className="px-5 py-1.5 rounded-lg text-[clamp(8px,1vw,12px)] font-bold text-[#0A4A4A] transition-all border border-[#D5D5D5] bg-[#E8F4F4] cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={onDeleteClick}
              className="px-5 py-1.5 rounded-lg text-[clamp(8px,1vw,12px)] font-bold text-[#D32323] bg-[#FFF2F2] transition-all border border-[#F7C6C6] cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
