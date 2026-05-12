import { FaCrown, FaMedal } from "react-icons/fa";
import { HiMiniShieldCheck } from "react-icons/hi2";
import { SiInfinityfree } from "react-icons/si";
import { MdVerified } from "react-icons/md";

export const pricingData = [
  {
    title: "Free",
    price: "0",
    period: "",
    message: "Free forever, no credit card required",
    features: [
      "Appears in Search",
      "Identity Verified Badge",
      "Up to 5 Text Reviews",
    ],
    medal: <SiInfinityfree />,
    nonFeatures: [
      "IRDAI License Verified",
      "Audio Reviews",
      "Video Reviews",
      "Recommendations",
      "Intro Video",
      "QR Code Download",
      "Founding Advisor Badge",
      "Priority Directory Listing",
      "Most Popular Badge",
    ],
    cardStyle:
      "hover:rounded-[16px] hover:border border-transparent hover:border-[#0D6060] bg-white hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)]",
    buttonText: "Free",
    buttonStyle:
      "flex items-center justify-center gap-2  md:min-w-0 lg:min-h-[44px] rounded-full text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 border-2 border-transparent bg-[#F8F6F1] hover:border-[#0D6060] hover:bg-[#F8F6F1] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[var(--labels-secondary-info,#6B7280)]",
    cover: "Your Plan",
    coverStyle:
      "absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[#0EA5E9] to-[#06B6D4] text-[#FFFFFF] rounded-full xl:text-[13px] text-xs px-1 xl:px-3 py-1 rounded-full",
    coverIcon: <MdVerified size={16} />,
  },
  {
    title: "Silver",
    price: "999",
    period: "/year",
    features: [
      "Appears in Search",
      "Identity Verified Badge",
      "IRDAI License Verified",
      "Unlimited Text Reviews",
      "Audio Reviews",
      "Recommendations",
    ],
    medal: <FaMedal />,
    nonFeatures: [
      "Video Reviews",
      "Intro Video",
      "QR Code Download",
      "Founding Advisor Badge",
      "Priority Directory Listing",
      "Most Popular Badge",
    ],
    cardStyle:
      "hover:rounded-[16px] hover:border border-transparent  hover:border-[#0D6060] bg-white hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)]",
    buttonText: "Silver",
    buttonStyle:
      "flex items-center justify-center gap-2  md:min-w-0 xl:min-h-[44px] rounded-full text-sm  md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 bg-(--primary-900,#0A4A4A) text-(--ct-as-badges-accents,#F59E0B) hover:bg-(--Primary-800,#076868) hover:text-(--ct-as-badges-accents,#F59E0B) hover:shadow-[0_4px_12px_rgba(13,96,96,0.25)] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[ var(--ct-as-badges-accents,#F59E0B)]",
    cover: "Your Plan",
    coverStyle:
      "absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] text-[#FFFFFF] rounded-full xl:text-[13px] text-xs px-1 xl:px-3 py-1 rounded-full",
    coverIcon: <FaMedal size={16} />,
  },
  {
    title: "Gold",
    price: "2999",
    period: "/year",
    features: [
      "Priority Search Listing",
      "Identity Verified Badge",
      "IRDAI License Verified",
      "Unlimited Text Reviews",
      "Audio Reviews",
      "Video Reviews",
      "Recommendations",
      "Intro Video",
      "QR Code Download",
      "Founding Advisor Badge",
      "Priority Directory Listing",
      "Most Popular Badge",
    ],
    medal: <FaCrown />,
    cardStyle:
      "hover:rounded-[16px] border border-[#F59E0B] bg-white hover:shadow-[0_0_4px_2px_rgba(217,119,6,0.25)]",
    buttonText: "Gold",
    buttonStyle:
      "flex items-center justify-center gap-2  md:min-w-0 xl:min-h-[44px] rounded-full text-xs sm:text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r from-[rgba(217,119,6,0.9)] to-[rgba(255,169,70,0.9)] hover:shadow-[0_4px_12px_rgba(217,119,6,0.25)] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[var(--Pearl-Whitepage-background,#F8F6F1)]",
    cover: "Your Plan",
    coverStyle:
      "absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[#D97706] to-[#FF8900] text-[#F8F6F1] rounded-full xl:text-[13px] text-xs px-1 xl:px-3 py-1 rounded-full",
    coverIcon: <FaCrown size={16} />,
  },
];
