export default function AchievementCard({
  data,
  onEditClick,
  onDeleteClick,
  ShowActions,
}) {
  return (
    <div className="w-full bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-t-[4px] border-t-[#0A4A4A] flex items-start gap-4 sm:gap-5 overflow-hidden hover:shadow-sm transition-shadow">
      
      {/* Left Icon Box */}
      <div className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] rounded-xl bg-[#FDF4EA] flex items-center justify-center flex-shrink-0 text-xl sm:text-2xl">
        {data?.icon || "💎"}
      </div>

      {/* Right Content Section */}
      <div className="flex flex-col flex-1 min-w-0">
        
        {/* Title */}
        <h3 className="text-[16px] sm:text-[18px] font-bold text-gray-900 font-poppins leading-tight truncate">
          {data?.title}
        </h3>
        
        {/* Subtitle / Description */}
        {data?.description && (
          <p className="text-[13px] sm:text-[14px] text-[#6B7280] font-normal mt-1 leading-snug break-words">
            {data.description}
          </p>
        )}

        {/* Year */}
        <p className="text-[13px] sm:text-[14px] font-bold text-[#0A4A4A] mt-2">
          {data?.achievement_year || data?.highlightText}
        </p>

        {/* Action Buttons */}
        {ShowActions && (
          <div className="flex items-center gap-3 mt-3">
            <button
              onClick={onEditClick}
              className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#0A4A4A] bg-[#E8F4F4] border border-[#D5D5D5] transition-all hover:bg-teal-50 cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={onDeleteClick}
              className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#D32323] bg-[#FFF2F2] border border-[#F7C6C6] transition-all hover:bg-red-50 cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}
      </div>
      
    </div>
  );
}