"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  AiOutlineLike,
} from "react-icons/ai";
import {
  BsArrowRepeat,
  BsChatSquare,
  BsShare,
} from "react-icons/bs";
import { CiBank, CiCalendar } from "react-icons/ci";
import { FaFacebookF, FaLink, FaPlay, FaPlayCircle, FaWhatsapp } from "react-icons/fa";
import { FaBuildingColumns, FaRegCirclePlay } from "react-icons/fa6";
import { FiShield } from "react-icons/fi";
import { IoIosPlay } from "react-icons/io";
import {
  IoQrCode,
} from "react-icons/io5";
import {
  MdBarChart,
  MdCall,
  MdLocationPin,
  MdOutlinePeople,
  MdOutlineRemoveRedEye,
  MdOutlineShare,
  MdOutlineStarBorder,
  MdOutlineThumbUp,
  MdOutlineWorkOutline,
  MdSms,
} from "react-icons/md";
import { TbDownload } from "react-icons/tb";
import JourneySection from "@/components/features/advisor/professional-journey/journey-section";
import AchievementCard from "@/components/features/advisor/achievements/achievement-card";
import LatestAchievementCard from "@/components/features/advisor/achievements/latest-achievement-card";
import Testimonials_filters from "@/components/features/advisor/Testimonials/Testimonials_filters";
import GalleryItem from "@/components/features/advisor/gallery/gallery-item";
import ServiceSection from "@/components/features/advisor/services/ServiceSection";
import FoundingAdvisorBadge from "@/components/ui/FoundingAdvisorBadge";
import Skeleton from "@/app/components/skeleton/Skeleton";
import ProgressBar from "@/app/components/ui/Progressionbar";
import YvityPremiumHero from "@/components/public-view/Footer";
import {
  calculateTotalClients,
  calculateTotalExperienceYears,
  formatExperienceDisplay,
} from "@/lib/advisor/publicMetrics";
import {
  hasGoldPlan,
  hasFoundingAdvisorBadge,
  hasQrDownloadAccess,
  hasVerifiedTick,
} from "@/lib/advisor/planFeatures";
import { IoCallOutline } from "react-icons/io5";
import { BsFillInfoSquareFill } from "react-icons/bs";
import { FaBuilding } from "react-icons/fa";
import { IoMdCheckmarkCircle } from "react-icons/io";

const getServiceLabels = (services = []) => {
  return [
    ...new Set(
      services
        .flatMap((service) => {
          const value =
            service?.service ||
            service?.service_type ||
            service?.name ||
            service?.category;

          return Array.isArray(value) ? value : [value];
        })
        .filter(Boolean),
    ),
  ];
};

const isMeaningfulProfileText = (value) => {
  const text = String(value || "").trim();
  const normalized = text.toLowerCase();

  if (!text) return false;
  if (
    ["test", "testing", "testingg", "demo", "sample", "na", "n/a"].includes(
      normalized,
    )
  ) {
    return false;
  }

  return text.length >= 20 || text.split(/\s+/).length >= 4;
};

const getAverageRating = (items = []) => {
  const ratings = items
    .map((item) => Number(item?.testimonial_rating ?? item?.rating ?? 0))
    .filter((rating) => Number.isFinite(rating) && rating > 0);

  if (!ratings.length) return 0;

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return Number((total / ratings.length).toFixed(1));
};

const formatAdvisorLocation = (city) => {
  const value = String(city || "").trim();
  if (!value) return "";

  if (/^nellore$/i.test(value)) {
    return "Nellore, AP";
  }

  return value;
};

const joinWithAnd = (items = []) => {
  const cleanItems = items.filter(Boolean);
  if (cleanItems.length <= 1) return cleanItems[0] || "";

  return `${cleanItems.slice(0, -1).join(", ")} and ${cleanItems.at(-1)}`;
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const getDaysAgo = (date) => {
  if (!date) return "-";
  const diff = Math.floor(
    (Date.now() - new Date(date)) / (1000 * 60 * 60 * 24),
  );

  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return `${diff} days ago`;
};

const buildJourneySections = (entries = []) => {
  const sectionMeta = {
    Education: {
      icon: BsFillInfoSquareFill,
      themeColor: "bg-[#0A4A4A]",
      textColor: "text-[#0A4A4A]",
    },
    Profession: {
      icon: FaBuilding,
      themeColor: "bg-[#0A4A4A]",
      textColor: "text-[#0A4A4A]",
    },
    Certificate: {
      icon: IoMdCheckmarkCircle,
      themeColor: "bg-[#0A4A4A]",
      textColor: "text-[#0A4A4A]",
    },
  };

  return Object.entries(
    entries.reduce((acc, entry) => {
      const key = entry?.entry_type || "Profession";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(entry);
      return acc;
    }, {}),
  ).map(([category, groupedEntries]) => {
    const meta = sectionMeta[category] || sectionMeta.Profession;

    return {
      id: category,
      category,
      icon: meta.icon,
      themeColor: meta.themeColor,
      textColor: meta.textColor,
      count: `${groupedEntries.length} entries`,
      entries: groupedEntries.map((entry) => {
        const startYear = entry?.from_year;
        const endYear = entry?.is_ongoing
          ? "Present"
          : entry?.to_year || entry?.date || "";
        const period =
          category === "Certificate"
            ? String(entry?.date || "")
            : startYear && endYear
              ? `${startYear} - ${endYear}`
              : startYear
                ? `${startYear}`
                : endYear
                  ? `${endYear}`
                  : "Details";

        return {
          id: entry?.id,
          period,
          title:
            entry?.title ||
            entry?.certificate_name ||
            entry?.degree_or_certificate ||
            "Journey Entry",
          subtitle:
            entry?.organisation ||
            entry?.institution ||
            entry?.service_category ||
            entry?.custom_service_category ||
            "",
          description: entry?.description || "",
          created_at: entry?.created_at,
        };
      }),
    };
  });
};

const defaultLoadingState = {
  services: false,
  testimonials: false,
  achievements: false,
  gallery: false,
  journey: false,
};

export default function PublicProfileScreen({
  profile,
  advisorId,
  loading = false,
  publicServices = [],
  publicTestimonials = [],
  publicAchievements = [],
  publicGallery = [],
  publicJourney = [],
  publicDataLoading = defaultLoadingState,
  showTopBar = false,
  onContactClick,
  onOpenIntroVideo,
  onCallAdvisor,
  onDownloadProfilePdf,
  isDownloadingPdf = false,
  modalNames,
  setActiveModal,
  canDownloadQr = false,
  disableFeedbackActions = false,
}) {
  const [activeTab, setActiveTab] = useState("Home");
  const [isExpanded, setIsExpanded] = useState(false);

  const user = profile?.user || profile;
  const advisor = profile?.advisor_profiles;
  const advisorScore = profile?.advisor_score || { total: 0, max: 100 };
  const profileSummary = profile?.profile_summary || {
    testimonials: 0,
    recommendations: 0,
    profile_shares: 0,
    profile_views: 0,
    clients: 0,
    member_since_year: "",
  };

  const showVerifiedTick = hasVerifiedTick(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const hasGoldAccess = hasGoldPlan(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const showFoundingAdvisorBadge = hasFoundingAdvisorBadge(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const canDownloadQrAccess = hasQrDownloadAccess(
    advisor?.subscription_plan,
    advisor?.account_status,
  );

  const canShowServices = Boolean(advisor?.ispublic_services);
  const canShowProfessional = Boolean(advisor?.ispublic_professional);
  const canShowAchievements = Boolean(advisor?.ispublic_achievements);
  const canShowGallery = Boolean(advisor?.ispublic_gallery);
  const canShowTestimonials = Boolean(advisor?.ispublic_testimonials);

  const companies = [
    {
      icon: <CiBank />,
      data: "Quick Response",
    },
    {
      icon: null,
      data: "Best Policy Advice",
    },
    {
      icon: null,
      data: "Great Experience",
    },
  ];

  const profileServices =
    canShowServices && publicServices.length
      ? publicServices
      : canShowServices && Array.isArray(advisor?.services)
        ? advisor.services
        : [];
  const serviceLabels = getServiceLabels(profileServices);
  const serviceExperienceYears = calculateTotalExperienceYears(profileServices);
  const serviceClientCount = calculateTotalClients(profileServices);
  const companyItems = Array.from(
    profileServices.reduce((map, service) => {
      const companyName = String(service?.company || "").trim();

      if (!companyName) {
        return map;
      }

      if (!map.has(companyName)) {
        map.set(companyName, {
          name: companyName,
          logoUrl: service?.company_logo_url || "",
        });
        return map;
      }

      const existingItem = map.get(companyName);
      if (!existingItem?.logoUrl && service?.company_logo_url) {
        map.set(companyName, {
          ...existingItem,
          logoUrl: service.company_logo_url,
        });
      }

      return map;
    }, new Map()).values(),
  );
  const companyNames = companyItems.map((company) => company.name);
  const specializationNames = [
    ...new Set(
      profileServices
        .flatMap((service) => {
          const values = [
            ...(Array.isArray(service?.key_services)
              ? service.key_services
              : []),
            ...(Array.isArray(service?.services) ? service.services : []),
          ];

          if (values.length > 0) {
            return values;
          }

          const fallback =
            service?.service ||
            service?.service_type ||
            service?.name ||
            service?.category;

          return Array.isArray(fallback) ? fallback : [fallback];
        })
        .filter(Boolean),
    ),
  ];

  const displaySpecializationItems = specializationNames.length
    ? specializationNames
    : serviceLabels.length
      ? serviceLabels
      : companies.map((company) => company.data);

  const topServiceItems = serviceLabels.length ? serviceLabels.slice(0, 2) : [];
  const advisorName = String(user?.name || "Advisor").trim();
  const advisorLocation = formatAdvisorLocation(user?.city);
  const advisorProfession =
    String(user?.profession || "").trim() ||
    (companyNames.some((company) => /lic/i.test(company))
      ? "LIC Advisor"
      : serviceLabels[0]
        ? `${serviceLabels[0]} Advisor`
        : "financial advisor");

  const achievementText = publicAchievements
    .map((achievement) =>
      [achievement?.title, achievement?.description, achievement?.organisation]
        .filter(Boolean)
        .join(" "),
    )
    .join(" ");
  const credentialHighlights = [
    /mdrt/i.test(achievementText) ? "an MDRT qualifier" : "",
    showVerifiedTick && (advisor?.is_verified || advisor?.profile_status)
      ? "a YVITY Verified Professional"
      : "",
  ];
  const credentialSentence = joinWithAnd(credentialHighlights)
    ? ` I am ${joinWithAnd(credentialHighlights)}.`
    : "";
  const generatedHomeDescription = `I am ${advisorName}, a ${advisorProfession}${
    advisorLocation ? ` based in ${advisorLocation}` : ""
  }${
    serviceExperienceYears
      ? ` with over ${serviceExperienceYears} years of experience`
      : ""
  }.${credentialSentence} My mission is to provide trusted, transparent advice that genuinely protects my clients' financial future.`;
  const homeDescription = isMeaningfulProfileText(advisor?.short_bio)
    ? advisor.short_bio.trim()
    : isMeaningfulProfileText(user?.bio)
      ? String(user?.bio || "").trim()
      : generatedHomeDescription;

  const maxLength = 130;
  const descriptionText = homeDescription || "-";
  const isLongText = descriptionText.length > maxLength;
  const aboutData = [
    showVerifiedTick
      ? advisor?.is_verified
        ? "Licence verified"
        : "Verified Advisor"
      : "",
  ].filter(Boolean);
  const summaryData = [
    {
      count:
        canShowServices && serviceExperienceYears
          ? formatExperienceDisplay(serviceExperienceYears).replace(/yrs$/i, "")
          : "0",
      label: "Yrs Exp",
    },
    {
      count: `${profileSummary.testimonials || 0}`,
      label: "Reviews",
    },
    {
      count: `${profileSummary.recommendations || 0}`,
      label: "Recomnds",
    },
    {
      count: `${canShowServices ? serviceClientCount : 0}`,
      label: "Happy Clients",
    },
  ];
  const averageRating = canShowTestimonials
    ? getAverageRating(publicTestimonials)
    : 0;
  const statsData = [
    {
      label: "Profile Shares",
      value: profileSummary.profile_shares || 0,
    },
    { label: "Avg Rating", value: averageRating },
    { label: "Profile Views", value: profileSummary.profile_views || 0 },
    {
      label: "Member Since",
      value:
        profileSummary.member_since_year ||
        user?.created_at?.slice(0, 4) ||
        "-",
    },
  ];
  const footerheadings = [
    { name: "Home", isvisible: true },
    { name: "Journey", isvisible: advisor?.ispublic_professional },
    { name: "Service", isvisible: advisor?.ispublic_services },
    { name: "Achievements", isvisible: advisor?.ispublic_achievements },
    { name: "Gallery", isvisible: advisor?.ispublic_gallery },
    { name: "Testimonials", isvisible: advisor?.ispublic_testimonials },
  ];
  const publicJourneySections = buildJourneySections(
    Array.isArray(publicJourney) ? publicJourney : [],
  );
  const advisorDisplayName = user?.name || "this advisor";
  const showCtaCard = Boolean(onContactClick || onCallAdvisor);
  const actions = [
    {
      label: "Recommend",
      icon: <AiOutlineLike />,
      modal: modalNames?.RECOMMEND,
    },
    {
      label: "Give Testimonials",
      icon: <BsChatSquare />,
      modal: modalNames?.TESTIMONIAL,
    },
    {
      label: "Share",
      icon: <BsShare />,
      modal: modalNames?.SHARE,
    },
    {
      label: "QR Code",
      icon: <IoQrCode />,
      modal: modalNames?.QR,
    },
  ];
  const introVideoAvailable = Boolean(
    hasGoldAccess && advisor?.intro_url?.trim(),
  );

  const getActionLockStatus = (label) => {
    switch (label) {
      case "Recommend":
        return disableFeedbackActions || advisor?.subscription_plan === "free";
      case "Give Testimonials":
        return disableFeedbackActions;
      case "Share":
        return false;
      case "QR Code":
        return !(canDownloadQr || canDownloadQrAccess);
      default:
        return false;
    }
  };

  const getActionLockMessage = (label) => {
    if (label === "QR Code") {
      return "Gold plan required";
    }

    if (disableFeedbackActions) {
      return "Unavailable in preview";
    }

    if (label === "Recommend") {
      return "Recommendations unavailable";
    }

    return `No ${label} yet`;
  };

  return (
    <>
      {showTopBar ? (
        <header className="h-[60px] bg-[#0A4A4A] w-full shadow-md flex justify-between items-center px-6">
          <div className="flex h-full items-center">
            <div className="relative flex h-[42px] w-[95px] items-center sm:h-[46px] sm:w-[115px] md:h-[50px] md:w-[130px] lg:w-[145px]">
              <Image
                src="/Landing/Navbarlogo.png"
                alt="Yvity Logo"
                fill
                priority
                className="object-contain object-left cursor-pointer"
              />
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1 flex gap-2 items-center ring-1 ring-yellow-500 rounded-full text-yellow-500 font-poppins cursor-pointer"
            onClick={onContactClick}
          >
            <IoCallOutline />
            contact
          </button>
        </header>
      ) : null}

      <div className="w-full min-w-0 overflow-x-hidden flex flex-col gap-4 p-4 sm:p-6 xl:px-[15px]">
        <div className="flex flex-col lg:flex-row pt-6 w-full gap-4">
          <div className="relative rounded-2xl bg-white shadow-sm flex-1">
            <div className="mb-[45px] w-full rounded-t-2xl overflow-visible relative">
              <div className="w-full h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] rounded-t-2xl overflow-hidden relative">
                {user?.banner_image_url ? (
                  <Image
                    src={user.banner_image_url}
                    alt="Profile banner"
                    fill
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    className="object-cover rounded-t-2xl"
                    priority
                  />
                ) : (
                  <Image
                    src="/advisor_banner_image.jpg"
                    alt="Default banner"
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 70vw, 100vw"
                    className="object-cover rounded-t-2xl"
                  />
                )}
              </div>
              {loading ? (
                <span className="absolute bottom-[-30px] md:bottom-[-35px] left-4 md:left-[30px] z-10">
                  <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 md:h-22 md:w-22 rounded-full" />
                </span>
              ) : (
                <span className="absolute bottom-[-30px] left-4 z-10 h-25 w-25 rounded-full md:bottom-[-35px] md:left-[30px] sm:h-20 sm:w-20 md:h-22 md:w-22">
                  <span className="relative block h-full w-full overflow-hidden rounded-full bg-[#0A4A4A] text-white ring-[3px] ring-white">
                    {user?.selfie_url ? (
                      <Image
                        src={user.selfie_url}
                        alt="User profile"
                        fill
                        priority
                        loading="eager"
                        sizes="(min-width: 768px) 88px, (min-width: 640px) 80px, 64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-2xl">
                        {user?.name?.charAt(0) || "U"}
                      </span>
                    )}
                  </span>
                  {showFoundingAdvisorBadge ? (
                    <FoundingAdvisorBadge variant="avatar" />
                  ) : null}
                </span>
              )}
            </div>

            {loading ? (
              <div className="px-4 md:px-6">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-2 w-full">
                    <Skeleton className="h-6 w-40 rounded-md" />
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-3 w-48 rounded-md" />
                  </div>

                  <div className="flex flex-col gap-2 pr-6">
                    <Skeleton className="h-8 w-28 rounded-full" />
                    <Skeleton className="h-8 w-32 rounded-full" />
                  </div>
                </div>

                <div className="mt-6 px-[29px]">
                  <Skeleton className="h-16 w-full rounded-lg" />
                </div>

                <div className="mt-4 px-[29px] flex gap-2">
                  <Skeleton className="h-7 w-28 rounded-full" />
                  <Skeleton className="h-7 w-32 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>

                <div className="mt-4 px-[29px]">
                  <Skeleton className="h-20 w-full rounded-lg" />
                </div>

                <div className="mt-4 px-[29px] grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-lg" />
                  ))}
                </div>

                <div className="mt-4 px-[29px] grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-10 rounded-lg" />
                  ))}
                </div>

                <div className="mt-3 px-[29px]">
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>
            ) : (
              <>
                <div className="px-4 md:px-6 flex min-w-0 flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                  <span className="flex min-w-0 flex-col gap-1">
                    <p className="text-[#111827] text-[18px] sm:text-[20px] md:text-[24px] font-bold leading-normal font-poppins">
                      {user?.name}
                    </p>

                    <p className="text-gray-700 text-xs font-normal leading-4 font-poppins">
                      {[user?.profession, user?.city].filter(Boolean).join(" • ")}
                    </p>
                  </span>

                  <div className="min-w-0 text-teal-950 text-sm font-medium leading-4 font-poppins flex gap-3 flex-wrap xl:justify-center">
                    {topServiceItems.map((item, index) => (
                      <span
                        key={index}
                        className="h-[28px] flex items-center px-3 py-2 bg-[#E0F4F3] rounded-full gap-2 text-[12px] font-medium border text-center"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="min-w-0 flex gap-2 items-center flex-wrap xl:justify-end">
                    {showFoundingAdvisorBadge ? (
                      <FoundingAdvisorBadge className="shrink-0" />
                    ) : null}
                    {aboutData.map((data, index) => (
                      <span
                        key={index}
                        className="h-[28px] md:gap-[8px] flex items-center text-[12px] p-[10px] text-teal-950 leading-normal font-poppins rounded-2xl bg-[#E8F1EE] border"
                      >
                        <CiBank />
                        {data}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pr-[30px] pl-[29px]">
                  <div className="bg-gradient-to-r from-[#022927] to-[#053F40] w-full pl-[20px] pr-[23px] py-[9px] mt-[24px] rounded-lg transition-all duration-300 ease-in-out">
                    <span
                      className="flex gap-5 h-full cursor-pointer transition-all duration-300"
                      onClick={() => onOpenIntroVideo?.()}
                      onKeyDown={(e) =>
                        e.key === "Enter" && onOpenIntroVideo?.()
                      }
                      role="button"
                      tabIndex={0}
                    >
                      <div className="flex gap-5 w-full transition-all duration-300">
                        <FaRegCirclePlay
                          size={40}
                          className="flex justify-center text-white items-center transition-all duration-300"
                        />
                        <span className="flex flex-col justify-between w-full">
                          <span className="flex gap-1 text-[#F8F6F1] text-[10px] text-xs sm:text-sm font-medium leading-4 font-poppins">
                            <IoIosPlay />
                            Watch Intro Video
                          </span>
                          <p className="text-[#82ADAD] text-[10px] sm:text-xs font-normal leading-4 font-poppins">
                            {introVideoAvailable
                              ? `${user?.name || "Advisor"} introduces himself`
                              : "Intro video not available"}
                          </p>
                        </span>
                      </div>
                    </span>
                  </div>
                </div>

                <div className="pl-[29px] pr-4 md:pr-[40px] mt-[16px]">
                  <div className="rounded-lg border border-[#E2E2E2] bg-[#F0F8F8] py-[12px] pl-[18px] pr-[34px] mt-[16px]">
                    <span className="flex items-center gap-[11px]">
                      <p className="text-gray-500 text-[10px] sm:text-xs md:text-xs mr-8 font-semibold leading-normal font-poppins">
                        YVITY Credibility Score
                      </p>
                      <h2 className="text-teal-950 text-base font-bold leading-4 font-poppins">
                        {advisorScore.total}/{" "}
                        <span className="font-normal">{advisorScore.max}</span>
                      </h2>
                    </span>
                    <span>
                      <ProgressBar
                        value={
                          advisorScore.max
                            ? (advisorScore.total / advisorScore.max) * 100
                            : 0
                        }
                      />
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-4">
                    {summaryData.map((item, index) => (
                      <div
                        key={index}
                        className="w-full h-full min-h-[70px] sm:min-h-[110px] p-2 sm:p-4 flex flex-col items-center justify-center gap-1 sm:gap-1.5 border border-[#E2E2E2] rounded-2xl bg-[#F0F8F8] cursor-pointer"
                      >
                        <span className="text-heading text-center font-poppins text-sm sm:text-base md:text-xl font-bold leading-none shrink-0">
                          {item.count}
                        </span>

                        <span className="text-secondaryLabel text-center font-poppins text-[10px] sm:text-xs font-semibold leading-tight whitespace-normal break-words w-full">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {actions.map((item, index) => {
                      const isLocked = getActionLockStatus(item.label);

                      return (
                        <div key={index} className="relative group w-full">
                          <button
                            type="button"
                            className="w-full py-3 px-4 flex flex-row items-center justify-center text-sm font-medium text-gray-800 hover:bg-gray-100 transition gap-2 cursor-pointer rounded-md border border-gray-200 bg-[#F0F8F8]"
                            onClick={() =>
                              !isLocked &&
                              item.modal &&
                              setActiveModal?.(item.modal)
                            }
                          >
                            {isLocked ? (
                              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                                <div className="bg-black/80 rounded-full p-1.5 flex items-center gap-1 transform scale-90 group-hover:scale-100 transition-transform duration-300 max-w-[90%]">
                                  <svg
                                    className="w-3.5 h-3.5 text-white shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                    />
                                  </svg>
                                  <span className="text-white text-[8px] sm:text-[10px] font-medium truncate">
                                    {getActionLockMessage(item.label)}
                                  </span>
                                </div>
                              </div>
                            ) : null}

                            <span
                              className={`flex flex-row items-center justify-center gap-2 transition-all duration-300 w-full ${
                                isLocked
                                  ? "blur-[1.5px] group-hover:blur-[2.5px]"
                                  : ""
                              }`}
                            >
                              <span className="text-sm sm:text-base shrink-0 flex items-center text-gray-500">
                                {item.icon}
                              </span>
                              <span className="text-[10px] sm:text-xs leading-tight whitespace-nowrap">
                                {item.label}
                              </span>
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="relative group col-span-1 sm:col-span-2 mt-3">
                    <button
                      type="button"
                      disabled={isDownloadingPdf || !advisorId}
                      onClick={onDownloadProfilePdf}
                      aria-busy={isDownloadingPdf}
                      className={`min-h-[45px] sm:min-h-[50px] col-span-1 sm:col-span-2 rounded-md flex items-center gap-2 justify-center text-xs sm:text-sm font-semibold transition mb-[19px] xl:mb-[39px] w-full ${
                        isDownloadingPdf || !advisorId
                          ? "bg-[#1F2937] text-white/80 cursor-not-allowed"
                          : "bg-black text-white hover:bg-gray-800 cursor-pointer"
                      }`}
                    >
                      <span className="flex items-center gap-2 transition-all duration-300">
                        <TbDownload />
                        {isDownloadingPdf
                          ? "Preparing PDF..."
                          : "Download PDF Profile"}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col gap-4 lg:justify-between w-full lg:w-[320px]">
            {loading ? (
              <div className="w-full px-[17px] py-[23px] flex flex-col gap-[15px] rounded-2xl bg-white shadow-soft">
                <div className="flex items-center gap-[15px]">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-28 rounded-md" />
                </div>

                <div className="flex flex-col gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="py-[8px] pl-5 pr-[10px] flex justify-between items-center rounded-lg bg-[#F0F8F8]"
                    >
                      <Skeleton className="h-3 w-24 rounded-md" />
                      <Skeleton className="h-4 w-10 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full px-[17px] py-[23px] flex flex-col gap-[15px] rounded-2xl bg-white shadow-soft">
                <span className="text-[var(--headings-important-text)] text-[16px] font-bold font-poppins leading-normal flex items-center gap-[15px]">
                  <span>
                    <MdBarChart />
                  </span>
                  Quick Stats
                </span>

                <div className="flex sm:hidden flex-row justify-between items-center w-full divide-x divide-[#E2E2E2] mt-2">
                  {statsData.map((item, index) => {
                    let Icon = MdOutlineRemoveRedEye;
                    if (item.label.toLowerCase().includes("member")) {
                      Icon = MdOutlinePeople;
                    }
                    if (item.label.toLowerCase().includes("rating")) {
                      Icon = MdOutlineStarBorder;
                    }
                    if (item.label.toLowerCase().includes("share")) {
                      Icon = MdOutlineShare;
                    }

                    return (
                      <div
                        key={`mobile-${index}`}
                        className="flex flex-col items-center justify-center flex-1 px-1 cursor-pointer group"
                      >
                        <div className="flex items-center justify-center gap-1.5 mb-1.5">
                          <span className="text-[#6B7280] text-[14px] group-hover:text-[var(--headings-important-text)] transition-colors">
                            <Icon />
                          </span>
                          <span className="text-[var(--headings-important-text)] text-[16px] font-bold font-poppins text-center leading-none">
                            {item.value}
                          </span>
                        </div>

                        <span className="text-[10px] font-normal text-[#6B7280] font-Nunito text-center leading-tight whitespace-normal break-words w-full">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden sm:flex flex-col flex-1 gap-2">
                  {statsData.map((item, index) => (
                    <div
                      key={`desktop-${index}`}
                      className="py-[8px] pl-5 pr-[10px] flex justify-between items-center rounded-lg bg-[#F0F8F8] cursor-pointer"
                    >
                      <span className="text-[12px] font-normal text-[#6B7280] font-Nunito leading-[16px]">
                        {item.label}
                      </span>
                      <span className="text-[var(--headings-important-text)] text-[14px] font-bold font-poppins text-right leading-normal">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && showCtaCard ? (
              <div className="hidden sm:flex w-full flex-col gap-6 rounded-[32px] border border-[#D9E0E5] bg-white px-6 py-7 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
                <div className="mx-auto space-y-3 text-center">
                  <h3 className="text-sm font-bold leading-[1.15] text-[#0F172A] font-poppins">
                    Get Expert Financial Guidance
                  </h3>
                  <p className="mx-auto text-[15px] leading-7 text-[#64748B] font-poppins">
                    Connect with {advisorDisplayName} for personalized advice
                  </p>
                </div>

                <div className="w-full flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={onContactClick}
                    className="w-fit flex items-center justify-between rounded-[30px] bg-[#FFA20A] px-10 py-3 text-left text-[#111827] shadow-[0_14px_28px_rgba(255,162,10,0.22)] transition hover:bg-[#f29900] cursor-pointer"
                  >
                    <CiCalendar className="text-[26px]" />
                    <span className="text-xs font-bold leading-[1.15] font-poppins">
                      Book Now
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onCallAdvisor}
                    className="w-fit flex items-center justify-between rounded-[30px] border border-[#D9E0E5] bg-[#F8FAFC] px-10 py-3 text-left text-[#111827] transition hover:bg-[#EEF2F7] cursor-pointer"
                  >
                    <MdCall className="text-[26px]" />
                    <span className="text-xs font-bold leading-[1.15] font-poppins">
                      Call Now
                    </span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-2xl bg-white shadow-soft">
          <div className="border-b border-[#E8F4F4] border-highlights rounded-t-2xl flex overflow-x-auto no-scrollbar md:pl-10">
            {loading
              ? [1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="p-[10px]">
                    <Skeleton className="h-4 w-20 rounded-md" />
                  </div>
                ))
              : footerheadings.map(
                  (heading, index) =>
                    heading.isvisible ? (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveTab(heading.name)}
                        className="relative font-poppins p-[10px] text-center text-[12px] md:text-sm cursor-pointer font-bold"
                      >
                        <span
                          className={`${
                            activeTab === heading.name
                              ? "text-primary-900"
                              : "text-gray-400"
                          }`}
                        >
                          {heading.name}
                        </span>

                        {activeTab === heading.name ? (
                          <motion.div
                            layoutId="footerTabUnderline"
                            className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-primary-900 rounded-full"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 35,
                            }}
                          />
                        ) : null}
                      </button>
                    ) : null,
                )}
          </div>

          <div className="pt-[20px] px-4 xl:pl-[40px] xl:pr-[240px] pb-[36px] flex flex-col gap-2">
            {loading ? (
              <>
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-[90%] rounded-md" />
                <Skeleton className="h-4 w-[80%] rounded-md" />

                <Skeleton className="h-4 w-40 mt-3 rounded-md" />

                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-28 rounded-full" />
                  ))}
                </div>

                <Skeleton className="h-4 w-32 mt-3 rounded-md" />

                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-8 w-24 rounded-full" />
                  ))}
                </div>
              </>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                >
                  {activeTab === "Home" ? (
                    <div className="flex flex-col gap-5">
                      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-2">
                        <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                          About
                        </h3>
                        <p className="text-[#6B7280] font-nunito text-sm font-normal leading-6">
                          {isExpanded || !isLongText
                            ? descriptionText
                            : `${descriptionText.substring(0, maxLength)}... `}
                        </p>
                        {isLongText ? (
                          <button
                            type="button"
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-[#0A4A4A] text-sm font-semibold text-left w-fit hover:underline"
                          >
                            {isExpanded ? "Show Less" : "Read More →"}
                          </button>
                        ) : null}
                      </div>

                      {canShowServices && companyItems.length > 0 ? (
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                          <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                            Companies Associated
                          </h3>

                          <div className="flex overflow-x-auto no-scrollbar items-center gap-3 sm:gap-4 pb-2">
                            {companyItems.map((company) => (
                              <div
                                key={company.name}
                                className="shrink-0 flex min-w-[150px] items-center rounded-2xl border border-[#E2E2E2] bg-white px-2 py-4 shadow-sm transition-shadow hover:shadow-md"
                              >
                                <div className="relative flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden">
                                  {company.logoUrl ? (
                                    <Image
                                      src={company.logoUrl}
                                      alt={`${company.name} logo`}
                                      fill
                                      sizes="72px"
                                      className="object-contain p-2"
                                    />
                                  ) : (
                                    <FaBuildingColumns className="text-[22px] text-[#0A4A4A]" />
                                  )}
                                </div>
                                <span className="line-clamp-2 text-sm sm:text-base font-semibold font-poppins text-gray-800">
                                  {company.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {canShowAchievements && publicAchievements.length > 0 ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Achievements
                            </h3>
                            {publicAchievements.length > 3 ? (
                              <button
                                type="button"
                                onClick={() => setActiveTab("Achievements")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            ) : null}
                          </div>
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {publicAchievements.slice(0, 3).map((achievement) => (
                              <div
                                key={achievement.id}
                                className="min-w-[180px] sm:min-w-[220px]"
                              >
                                <AchievementCard
                                  data={achievement}
                                  ShowActions={false}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {canShowTestimonials && publicTestimonials.length > 0 ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Testimonials
                            </h3>
                            {publicTestimonials.length > 2 ? (
                              <button
                                type="button"
                                onClick={() => setActiveTab("Testimonials")}
                                className="text-[#E8A317] hover:text-[#C58B12] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap transition-colors"
                              >
                                View All &rarr;
                              </button>
                            ) : null}
                          </div>

                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {publicTestimonials.slice(0, 2).map((testimonial, idx) => (
                              <div
                                key={testimonial.id || idx}
                                className="min-w-[240px] sm:min-w-[280px] max-w-[320px] flex-shrink-0 bg-white p-4 rounded-2xl border border-[#E2E2E2] flex flex-col gap-2 shadow-sm"
                              >
                                {(testimonial.testimonial_type ||
                                  testimonial.type) === "audio" ? (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">
                                      Audio
                                    </span>
                                    {testimonial.media_url ? (
                                      <audio
                                        controls
                                        className="w-full h-8 my-auto"
                                        src={testimonial.media_url}
                                      />
                                    ) : (
                                      <div className="flex flex-col items-center my-auto gap-1">
                                        <span className="text-2xl text-[#0A4A4A]">
                                          &#9654;
                                        </span>
                                        <span className="text-xs text-gray-400">
                                          No audio provided
                                        </span>
                                      </div>
                                    )}
                                  </>
                                ) : (testimonial.testimonial_type ||
                                    testimonial.type) === "video" ? (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">
                                      Video
                                    </span>
                                    {testimonial.media_url ? (
                                      <video
                                        controls
                                        className="w-full h-[100px] rounded-md object-cover bg-black mt-1"
                                      >
                                        <source
                                          src={testimonial.media_url}
                                          type="video/mp4"
                                        />
                                      </video>
                                    ) : (
                                      <div className="flex flex-col items-center my-auto gap-1">
                                        <FaPlayCircle className="text-2xl text-[#0A4A4A]" />
                                        <span className="text-xs text-gray-400">
                                          No video provided
                                        </span>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">
                                      Text
                                    </span>
                                    <p className="text-gray-600 text-sm leading-5 line-clamp-3 font-nunito my-auto">
                                      {testimonial.content ||
                                        testimonial.message ||
                                        ""}
                                    </p>
                                  </>
                                )}

                                {testimonial.reply_text ? (
                                  <div className="rounded-xl border border-[#D8E6E3] bg-gradient-to-r from-[#F6FBFA] to-[#EDF6F4] px-3 py-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0A4A4A]">
                                      Reply
                                    </p>
                                    <p className="mt-1 text-[13px] leading-5 text-[#37514D] line-clamp-3">
                                      {testimonial.reply_text}
                                    </p>
                                  </div>
                                ) : null}

                                <div className="flex items-center gap-1 mt-auto pt-2 border-t border-gray-100">
                                  <span className="text-yellow-500 text-sm">
                                    {"★".repeat(
                                      testimonial.testimonial_rating ||
                                        testimonial.rating ||
                                        5,
                                    )}
                                  </span>
                                  <span className="text-xs font-semibold text-gray-700 ml-1 truncate">
                                    - {testimonial.name || "Anonymous"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {!canShowServices ? (
                        <div className="rounded-2xl border border-[#d7e7e6] bg-[#f5fbfa] px-4 py-4 text-sm text-[#55706f] font-poppins">
                          Service details are currently private on this public
                          profile.
                        </div>
                      ) : null}

                      {(displaySpecializationItems.length > 0 || publicServices.length > 0) &&
                      canShowServices ? (
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                          <h3 className="text-[14px] sm:text-[16px] font-bold text-gray-900 font-poppins">
                            Specialization
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            {displaySpecializationItems.map((specialization, index) => (
                              <span
                                key={index}
                                className="px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold font-poppins text-gray-800 rounded-xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-shadow cursor-default"
                              >
                                {specialization}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : activeTab === "Service" && canShowServices ? (
                    publicDataLoading.services ? (
                      <div className="flex items-center justify-center py-8">
                        <Skeleton className="h-40 w-full" />
                      </div>
                    ) : publicServices.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ServiceSection
                          data={publicServices}
                          ShowActions={false}
                        />
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm font-medium">
                        No services available
                      </p>
                    )
                  ) : activeTab === "Achievements" && canShowAchievements ? (
                    publicDataLoading.achievements ? (
                      <div className="flex items-center justify-center py-8">
                        <Skeleton className="h-40 w-full" />
                      </div>
                    ) : publicAchievements.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {publicAchievements.map((achievement) => (
                          <AchievementCard
                            key={achievement.id}
                            data={achievement}
                            ShowActions={false}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm font-medium">
                        No achievements available
                      </p>
                    )
                  ) : activeTab === "Gallery" && canShowGallery ? (
                    publicDataLoading.gallery ? (
                      <div className="flex items-center justify-center py-8">
                        <Skeleton className="h-40 w-full" />
                      </div>
                    ) : publicGallery.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                        {publicGallery.map((item) => (
                          <GalleryItem
                            showActions={false}
                            key={item.id}
                            data={item}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm font-medium">
                        No gallery items available
                      </p>
                    )
                  ) : activeTab === "Testimonials" && canShowTestimonials ? (
                    <Testimonials_filters
                      showActions={false}
                      testimonials={publicTestimonials}
                      allTestimonials={publicTestimonials}
                    />
                  ) : activeTab === "Journey" && canShowProfessional ? (
                    publicDataLoading.journey ? (
                      <div className="flex items-center justify-center py-8">
                        <Skeleton className="h-40 w-full" />
                      </div>
                    ) : publicJourneySections.length > 0 ? (
                      <div className="flex flex-col gap-5">
                        {publicJourneySections.map((section) => (
                          <JourneySection
                            key={section.id}
                            data={section}
                            showActions={false}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm font-medium">
                        No journey data available
                      </p>
                    )
                  ) : (
                    <p className="text-gray-400 text-sm font-medium">
                      No data available
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {!loading && showCtaCard ? (
        <div className="sm:hidden px-4 pb-4">
          <div className="rounded-[28px] border border-[#D9E0E5] bg-white px-4 py-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            <div className="space-y-2 text-center">
              <h3 className="text-xs md:text-sm font-bold leading-tight text-[#0F172A] font-poppins">
                Get Expert Financial Guidance
              </h3>
              <p className="text-xs leading-5 text-[#64748B] font-poppins">
                Connect with {advisorDisplayName} for personalized advice
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={onContactClick}
                className="flex items-center justify-center gap-2 rounded-full bg-[#FFA20A] px-3 py-4 text-[15px] font-bold text-[#111827] cursor-pointer"
              >
                <CiCalendar className="text-xs" />
                <span>Book Now</span>
              </button>
              <button
                type="button"
                onClick={onCallAdvisor}
                className="flex items-center justify-center gap-2 rounded-full border border-[#D9E0E5] bg-[#F8FAFC] px-3 py-4 text-[15px] font-bold text-[#111827] cursor-pointer"
              >
                <MdCall className="text-xs" />
                <span>Call Now</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <YvityPremiumHero />
    </>
  );
}
