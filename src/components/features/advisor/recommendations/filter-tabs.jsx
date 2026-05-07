import { MdVerifiedUser } from "react-icons/md";

export default function FilterTabs({
  activeFilter = "all",
  allCount = 0,
  verifiedCount = 0,
  thisMonthCount = 0,
  onFilterChange,
}) {
  const commonClassName =
    "bg-white hover:bg-[#0A4A4A] text-[#111827] hover:text-white rounded-full text-sm font-bold transition-colors cursor-pointer";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        aria-pressed={activeFilter === "all"}
        onClick={() => onFilterChange?.("all")}
        className={`${commonClassName} px-5 py-2 shadow-sm`}
      >
        All ({allCount})
      </button>

      {/* <button
        type="button"
        aria-pressed={activeFilter === "verified"}
        onClick={() => onFilterChange?.("verified")}
        className={`${commonClassName} px-4 py-2 flex items-center gap-1.5`}
      >
        <MdVerifiedUser className="w-4 h-4" />
        Verified ({verifiedCount})
      </button> */}

      <button
        type="button"
        aria-pressed={activeFilter === "this-month"}
        onClick={() => onFilterChange?.("this-month")}
        className={`${commonClassName} px-5 py-2`}
      >
        This month ({thisMonthCount})
      </button>
    </div>
  );
}
