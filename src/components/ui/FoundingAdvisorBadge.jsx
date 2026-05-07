import Image from "next/image";
import { Star } from "lucide-react";

export default function FoundingAdvisorBadge({
  className = "",
  variant = "pill",
}) {
  if (variant === "avatar") {
    return (
      <span
        className={`pointer-events-none absolute -bottom-2 right-3 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-[0_4px_12px_rgba(13,96,96,0.18)] ring-2 ring-white ${className}`}
        aria-label="Founding Advisor badge"
        title="Founding Advisor"
      >
        <span className="relative flex items-center justify-center rounded">
            <Image
              src="/svgs/home/advisor_card/verified.svg"
              alt=""
              width={9}
              height={11}
              className="h-[11px] w-[9px]"
            />
        </span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#F6E6BE] bg-[#FFF7E8] px-3 py-1.5 text-[#D88700] shadow-[0_2px_8px_rgba(219,132,0,0.08)] ${className}`}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFF2BF] text-[#F3B316]">
        <Star className="h-3 w-3 fill-current" />
      </span>
      <span className="font-poppins text-xs font-medium leading-none sm:text-sm">
        Founding Advisor
      </span>
    </div>
  );
}
