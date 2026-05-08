// export default function AchievementCard({
//   data,
//   onEditClick,
//   onDeleteClick,
//   ShowActions,
// }) {
//   return (
//     <div className="w-full bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-t-[4px] border-t-[#0A4A4A] flex items-start gap-4 sm:gap-5 overflow-hidden hover:shadow-sm transition-shadow">
      
//       {/* Left Icon Box */}
//       <div className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] rounded-xl bg-[#FDF4EA] flex items-center justify-center flex-shrink-0 text-xl sm:text-2xl">
//         {data?.icon || "💎"}
//       </div>

//       {/* Right Content Section */}
//       <div className="flex flex-col flex-1 min-w-0">
        
//         {/* Title */}
//         <h3 className="text-[16px] sm:text-[18px] font-bold text-gray-900 font-poppins leading-tight truncate">
//           {data?.title}
//         </h3>
        
//         {/* Subtitle / Description */}
//         {data?.description && (
//           <p className="text-[13px] sm:text-[14px] text-[#6B7280] font-normal mt-1 leading-snug break-words">
//             {data.description}
//           </p>
//         )}

//         {/* Year */}
//         <p className="text-[13px] sm:text-[14px] font-bold text-[#0A4A4A] mt-2">
//           {data?.achievement_year || data?.highlightText}
//         </p>

//         {/* Action Buttons */}
//         {ShowActions && (
//           <div className="flex items-center gap-3 mt-3">
//             <button
//               onClick={onEditClick}
//               className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#0A4A4A] bg-[#E8F4F4] border border-[#D5D5D5] transition-all hover:bg-teal-50 cursor-pointer"
//             >
//               Edit
//             </button>
//             <button
//               onClick={onDeleteClick}
//               className="px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#D32323] bg-[#FFF2F2] border border-[#F7C6C6] transition-all hover:bg-red-50 cursor-pointer"
//             >
//               Delete
//             </button>
//           </div>
//         )}
//       </div>
      
//     </div>
//   );
// }


"use client";

import {
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";

export default function AchievementCard({
  data,
  onEditClick,
  onDeleteClick,
  ShowActions,
}) {
  return (
    <div className="group overflow-hidden rounded-3xl border border-[#E7E7E7] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
      
      {/* Image Section */}
      <div className="relative overflow-hidden">
        
        {/* Image */}
        <div className="h-[220px] overflow-hidden sm:h-[250px] lg:h-[260px]">
          <img
            src={
              data?.image ||
              "https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=1200&auto=format&fit=crop"
            }
            alt={data?.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Top Row */}
        <div className="absolute left-4 right-4 top-4 flex items-start justify-between">
          
          {/* Badge */}
          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-2 py-1.5 backdrop-blur-md">
            <span className="text-lg">
              {data?.icon || "🏆"}
            </span>
            {/* <span className="text-xs font-semibold tracking-wide text-white">
              Achievement
            </span> */}
          </div>

          {/* Actions */}
          {ShowActions && (
            <div className="flex translate-y-2 items-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              
              <button
                onClick={onEditClick}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/25 cursor-pointer"
              >
                <Pencil size={16} />
              </button>

              <button
                onClick={onDeleteClick}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-red-300/30 bg-red-500/20 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-red-500/30 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Content */}
      <div className="bg-[#0A4A4A] p-5">
         {/* Title */}
        <h3 className="line-clamp-2 text-md font-bold leading-snug text-white">
          {data?.title}
        </h3>
        
        {/* Type */}
        <div className="mb-2 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-sm">
          {data?.type || "General"}
        </div>

        {/* Year */}
        <div className="mt-2 flex items-center gap-2 text-white/90">
          <CalendarDays size={16} />

          <span className="text-[10px] font-medium">
            {data?.achievement_year || data?.highlightText}
          </span>
        </div>
      </div>
    </div>
  );
}