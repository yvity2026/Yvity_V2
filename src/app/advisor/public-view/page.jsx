"use client";
import ProgressBar from "@/app/components/ui/Progressionbar";
import React, { useEffect, useState } from "react";
import { FiShield } from "react-icons/fi";
import { CiCalendar } from "react-icons/ci"
import {
  BsChatDots,
  BsChatSquare,
  BsFillInfoSquareFill,
  BsShare,

} from "react-icons/bs";
import { CiBank } from "react-icons/ci";
import {
  FaBuilding,
  FaFacebookF,
  FaLink,
  FaPlay,
  FaPlayCircle,
  FaWhatsapp,
} from "react-icons/fa";
import { IoIosCall, IoIosPlay, IoMdCheckmarkCircle } from "react-icons/io";
import {
  MdBarChart,
  MdCall,
  MdLocationPin,
  MdOutlineChevronLeft,
  MdOutlineMail,
  MdSms,
} from "react-icons/md";
import { TbAlertSquareFilled, TbDownload, TbMail } from "react-icons/tb";
import { useRouter } from "next/navigation";
import { ModalWrapper } from "@/app/components/layout/ModalWrapper";
import { IoClose, IoQrCode } from "react-icons/io5";
import { FiArrowRight, FiCheckCircle, FiUpload } from "react-icons/fi";
import { QRCodeCanvas } from "qrcode.react";
import { AiOutlineLike } from "react-icons/ai";
import { FaRegCirclePlay } from "react-icons/fa6";
import { BiSolidCapsule } from "react-icons/bi";
import { PiHospitalBold } from "react-icons/pi";
import { MdVideoCameraFront } from "react-icons/md";
import { BsArrowRepeat } from "react-icons/bs"
import toast from "react-hot-toast";
import { ChevronDown, ShieldCheck } from "lucide-react";
import JourneySection from "@/components/features/advisor/professional-journey/journey-section";
const journeyData = [];
import AchievementCard from "@/components/features/advisor/achievements/achievement-card";
import { achievementsData } from "@/components/features/advisor/achievements/achievementsData";
import Testimonials_filters from "@/components/features/advisor/Testimonials/Testimonials_filters";
// import { galleryData } from "../gallery/page";
const galleryData = [];
import GalleryItem from "@/components/features/advisor/gallery/gallery-item";
import ServiceSection from "@/components/features/advisor/services/ServiceSection";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "@/app/components/skeleton/Skeleton";
import Image from "next/image";
import { useAuth } from "@/context/AuthUserContext";
import GiveTestimonialModal from "@/components/features/user/landing/modals/public-profile/GiveTestimonialModal";
import {
  advisorQrCodeImageSettings,
  advisorQrCodeLevel,
} from "@/lib/advisor/qrBranding";
import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";
import {
  calculateTotalClients,
  calculateTotalExperienceYears,
  formatExperienceDisplay,
} from "@/lib/advisor/publicMetrics";
import FoundingAdvisorBadge from "@/components/ui/FoundingAdvisorBadge";
import {
  hasFoundingAdvisorBadge,
  hasGoldPlan,
  hasQrDownloadAccess,
  hasVerifiedTick,
} from "@/lib/advisor/planFeatures";
import LatestAchievementCard from "@/components/features/advisor/achievements/latest-achievement-card";
import { openSmsShare } from "@/lib/share/openSmsShare";
import { recordProfileShare } from "@/lib/share/recordProfileShare";

const getServiceLabels = (services = []) =>
  [
    ...new Set(
      services
        .flatMap((service) => [
          service?.service,
          service?.serviceType,
          service?.service_type,
          service?.title,
          service?.name,
          service?.category,
        ])
        .filter(Boolean),
    ),
  ];

const isMeaningfulProfileText = (value) => {
  const text = String(value || "").trim();
  const normalized = text.toLowerCase();

  if (!text) return false;
  if (["test", "testing", "testingg", "demo", "sample", "na", "n/a"].includes(normalized)) {
    return false;
  }

  return text.length >= 20 || text.split(/\s+/).length >= 4;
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

const formatMonthYear = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
};

const getDaysAgoLabel = (value) => {
  if (!value) return "Recently updated";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return "Updated today";
  if (diffDays === 1) return "Last updated 1 day ago";

  return `Last updated ${diffDays} days ago`;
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
    (entries || []).reduce((acc, entry) => {
      const key = entry?.entry_type || "Journey";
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
        };
      }),
    };
  });
};

const getApprovedTestimonials = (items = []) =>
  items.filter((item) => item?.status === "approved");

const PublicViewPage = () => {
  const qrRef = React.useRef(null);
  const { user, advisor, loading: authLoading } = useAuth();
  const [activeModal, setActiveModal] = useState(null);
  const [appOrigin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "",
  );
  const [serverBaseUrl, setServerBaseUrl] = useState("");
  const [advisorScore, setAdvisorScore] = useState({
    total: 0,
    max: 100,
  });
  const [profileSummary, setProfileSummary] = useState({
    exp: "0.0",
    testimonials: 0,
    recommendations: 0,
    profile_views: 0,
    clients: 0,
    member_since_year: "",
  });
  const [publicServices, setPublicServices] = useState([]);
  const [publicTestimonials, setPublicTestimonials] = useState([]);
  const [publicAchievements, setPublicAchievements] = useState([]);
  const [publicGallery, setPublicGallery] = useState([]);
  const [publicJourney, setPublicJourney] = useState([]);
  const hasGoldAccess = hasGoldPlan(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const showVerifiedTick = hasVerifiedTick(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const showFoundingAdvisorBadge = hasFoundingAdvisorBadge(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const canDownloadQr = hasQrDownloadAccess(
    advisor?.subscription_plan,
    advisor?.account_status,
  );
  const introVideoUrl =
    hasGoldAccess ? advisor?.intro_url?.trim() || "" : "";
  const introVideoTitle = user?.name
    ? `${user.name} Introduction`
    : "Advisor Introduction";
  const introVideoSubtitle = [user?.profession, user?.city]
    .filter(Boolean)
    .join(" â€¢ ");
  const advisorProfileSlug = resolveAdvisorProfileSlug(
    advisor?.profile_slug,
    user?.name,
  );
  const advisorProfileId = advisor?.advisor_id || user?.id || "";
  const publicProfilePath = advisorProfileSlug
    ? `/${advisorProfileSlug}`
    : advisorProfileId
      ? `/${advisorProfileId}`
      : "";
  const publicBaseUrl = serverBaseUrl || appOrigin;
  const normalizedBaseUrl = publicBaseUrl
    ? publicBaseUrl.replace(/\/+$/, "")
    : "";
  const publicProfileUrl =
    normalizedBaseUrl && publicProfilePath
      ? `${normalizedBaseUrl}${publicProfilePath}`
      : publicProfilePath;
  const publicProfileLabel = publicProfileUrl
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  const qrDownloadFileName = `${advisorProfileSlug || "advisor"}-qr.png`;
  const shareTrackingPayload = {
    profileId: advisor?.id,
    advisorId: advisorProfileId,
    pageSource: "advisor-public-view",
    shareType: "self",
  };
  const galleryData = [

  ]
  const MODALS = {
    TESTIMONIAL: "testimonial",
    RECOMMEND: "recommend",
    SHARE: "share",
    VIDEO: "video",
    QR: "qr",
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchPublicBaseUrl() {
      try {
        const response = await fetch("/api/config/public-base-url", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result?.baseUrl || !isMounted) {
          return;
        }

        setServerBaseUrl(result.baseUrl);
      } catch (error) {
        console.error("Failed to load public base URL:", error);
      }
    }

    fetchPublicBaseUrl();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchAdvisorScore() {
      try {
        const response = await fetch("/api/advisor/yvity-score-summary", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result?.success || !isMounted) {
          return;
        }

        setAdvisorScore({
          total: result.data?.total ?? 0,
          max: result.data?.max ?? 100,
        });
      } catch (error) {
        console.error("Failed to load advisor score:", error);
      }
    }

    fetchAdvisorScore();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    let isMounted = true;

    async function fetchProfileSummary() {
      try {
        const response = await fetch("/api/advisor/public-view-summary", {
          method: "GET",
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result?.success || !isMounted) {
          return;
        }

        setProfileSummary({
          exp: result.data?.exp ?? "0.0",
          testimonials: result.data?.testimonials ?? 0,
          recommendations: result.data?.recommendations ?? 0,
          profile_views: result.data?.profile_views ?? 0,
          clients: result.data?.clients ?? 0,
          member_since_year: result.data?.member_since_year ?? "",
        });
      } catch (error) {
        console.error("Failed to load profile summary:", error);
      }
    }

    fetchProfileSummary();

    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.created_at]);

  useEffect(() => {
    if (!advisorProfileId || !user?.id) return;

    let isMounted = true;

    async function fetchPublicSections() {
      try {
        const [
          servicesResponse,
          testimonialsResponse,
          achievementsResponse,
          galleryResponse,
          journeyResponse,
        ] = await Promise.all([
          fetch("/api/advisor/services", {
            cache: "no-store",
          }),
          fetch("/api/advisor/testimonials", {
            cache: "no-store",
          }),
          fetch(`/api/public/advisor/${advisorProfileId}/achievements`, {
            cache: "no-store",
          }),
          fetch(`/api/public/advisor/${advisorProfileId}/gallery`, {
            cache: "no-store",
          }),
          fetch(`/api/public/advisor/${advisorProfileId}/journey`, {
            cache: "no-store",
          }),
        ]);

        const [
          servicesResult,
          testimonialsResult,
          achievementsResult,
          galleryResult,
          journeyResult,
        ] = await Promise.all([
          servicesResponse.json(),
          testimonialsResponse.json(),
          achievementsResponse.json(),
          galleryResponse.json(),
          journeyResponse.json(),
        ]);

        if (!isMounted) {
          return;
        }

        setPublicServices(
          servicesResponse.ok && Array.isArray(servicesResult?.services)
            ? servicesResult.services
            : [],
        );
        setPublicTestimonials(
          testimonialsResponse.ok && Array.isArray(testimonialsResult?.data)
            ? getApprovedTestimonials(testimonialsResult.data)
            : [],
        );
        setPublicAchievements(
          achievementsResponse.ok && Array.isArray(achievementsResult?.data)
            ? achievementsResult.data
            : [],
        );
        setPublicGallery(
          galleryResponse.ok && Array.isArray(galleryResult?.data)
            ? galleryResult.data
            : [],
        );
        setPublicJourney(
          journeyResponse.ok && Array.isArray(journeyResult?.data)
            ? journeyResult.data
            : [],
        );
      } catch (error) {
        console.error("Failed to load public profile sections:", error);
      }
    }

    fetchPublicSections();

    return () => {
      isMounted = false;
    };
  }, [advisorProfileId, user?.id]);

  const handleEditClick = (entry) => {
    setEditingEntry(entry);
    setIsEntryModalOpen(true);
  };

  const handleDeleteClick = (entry) => {
    setDeletingEntry(entry);
    setIsDeleteModalOpen(true);
  };

  const handleOpenIntroVideo = () => {
    if (!introVideoUrl) {
      toast.error("Intro video is not available");
      return;
    }

    setActiveModal(MODALS.VIDEO);
  };

  const downloadQR = () => {
    if (!canDownloadQr) {
      toast.error("QR download is available on the Gold plan");
      return;
    }

    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const pngUrl = canvas.toDataURL("image/png");

    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = qrDownloadFileName;
    link.click();
  };

  const handleCallAdvisor = () => {
    if (!advisorPhone) {
      toast.error("Advisor mobile number is not available");
      return;
    }

    window.location.href = `tel:${advisorPhone}`;
  };

  const handleWhatsappAdvisor = () => {
    if (!advisorWhatsappPhone) {
      toast.error("Advisor WhatsApp number is not available");
      return;
    }

    const message = encodeURIComponent("Hi, I want to connect with you.");
    window.open(
      `https://wa.me/${advisorWhatsappPhone}?text=${message}`,
      "_blank",
    );
  };

  const handleEmailAdvisor = () => {
    if (!advisorEmail) {
      toast.error("Advisor email is not available");
      return;
    }

    const subject = encodeURIComponent("Inquiry");
    const body = encodeURIComponent("Hello, I would like to connect.");
    window.location.href = `mailto:${advisorEmail}?subject=${subject}&body=${body}`;
  };

  const handleShareOnWhatsApp = () => {
    if (!publicProfileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "whatsapp",
    });
    window.open(
      `https://wa.me/?text=${encodeURIComponent(publicProfileUrl)}`,
      "_blank",
    );
  };

  const handleShareByEmail = () => {
    if (!publicProfileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "email",
    });
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
        "Advisor Profile",
      )}&body=${encodeURIComponent(publicProfileUrl)}`,
      "_blank",
    );
  };

  const handleShareBySms = () => {
    if (!publicProfileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "sms",
    });
    openSmsShare(publicProfileUrl);
  };

  const handleShareOnFacebook = () => {
    if (!publicProfileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "facebook",
    });
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicProfileUrl)}`,
      "_blank",
    );
  };

  const handleCopyProfileLink = async () => {
    if (!publicProfileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "copy",
    });
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      toast.success("Profile link copied");
    } catch (error) {
      window.prompt("Copy this link:", publicProfileUrl);
    }
  };

  const advisorPhone = String(user?.mobile || user?.mobile_number || "").replace(
    /\D/g,
    "",
  );
  const advisorWhatsappPhone =
    advisorPhone.length === 10 ? `91${advisorPhone}` : advisorPhone;
  const advisorEmail = String(user?.email || "").trim();
  const profileServices = publicServices.length
    ? publicServices
    : Array.isArray(advisor?.services)
      ? advisor.services
      : [];
  const serviceLabels = getServiceLabels(profileServices);
  const maxExperienceYears =
    profileSummary.exp && profileSummary.exp !== "0.0"
      ? profileSummary.exp
      : calculateTotalExperienceYears(profileServices);
  const serviceClientCount =
    Number(profileSummary.clients) > 0
      ? profileSummary.clients
      : calculateTotalClients(profileServices);
  const companyNames = [
    ...new Set(profileServices.map((service) => service?.company).filter(Boolean)),
  ];
  const specializationNames = [
    ...new Set(
      profileServices
        .flatMap((service) =>
          Array.isArray(service?.key_services)
            ? service.key_services
            : Array.isArray(service?.services)
              ? service.services
              : [],
        )
        .filter(Boolean),
    ),
  ];
  const advisorName = String(user?.name || "Advisor").trim();
  const advisorLocation = formatAdvisorLocation(user?.city);
  const advisorProfession =
    String(user?.profession || "").trim() ||
    (companyNames.some((company) => /lic/i.test(company))
      ? "LIC Advisor"
      : serviceLabels[0]
        ? `${serviceLabels[0]} Advisor`
        : "financial advisor");
  const aboutData = [
    advisorProfession,
    advisorLocation,
    showVerifiedTick
      ? advisor?.profile_status
        ? "Licence verified"
        : "Verified Advisor"
      : "",
  ].filter(Boolean);
  const summaryData = [
    {
      count: formatExperienceDisplay(maxExperienceYears),
      label: "Exp",
    },
    {
      count: `${profileSummary.testimonials || 0}`,
      label: "Reviews",
    },
    {
      count: `${profileSummary.recommendations || 0}`,
      label: "Recs",
    },
    {
      count: `${serviceClientCount}`,
      label: "Clients",
    },
  ];

  const statsData = [
    { label: "Testimonials", value: profileSummary.testimonials || 0 },
    { label: "Recommendations", value: profileSummary.recommendations || 0 },
    { label: "Profile Views", value: profileSummary.profile_views || 0 },
    {
      label: "Member Since",
      value:
        profileSummary.member_since_year || user?.created_at?.slice(0, 4) || "-",
    },
  ];

  const stats = [
    {
      icon: <MdLocationPin />,
      data: user?.city || "Location unavailable",
    },
    {
      icon: <CiCalendar />,
      data: `Member since ${formatMonthYear(user?.created_at) || "-"}`,
    },
    {
      icon: <FiShield />,
      data: advisor?.profile_status
        ? "IRDAI License verified"
        : "IRDAI License pending verification",
    },
    {
      icon: <BsArrowRepeat />,
      data: getDaysAgoLabel(advisor?.updated_at || user?.updated_at),
    },
  ];
  const achievementText = publicAchievements
    .map((achievement) =>
      [achievement?.title, achievement?.description, achievement?.organisation]
        .filter(Boolean)
        .join(" "),
    )
    .join(" ");
  const credentialHighlights = [
    /mdrt/i.test(achievementText) ? "an MDRT qualifier" : "",
    showVerifiedTick && advisor?.profile_status
      ? "a YVITY Verified Professional"
      : "",
  ];
  const credentialSentence = joinWithAnd(credentialHighlights)
    ? ` I am ${joinWithAnd(credentialHighlights)}.`
    : "";
  const generatedHomeDescription = `I am ${advisorName}, a ${advisorProfession}${advisorLocation ? ` based in ${advisorLocation}` : ""
    }${maxExperienceYears ? ` with over ${maxExperienceYears} years of experience` : ""
    }.${credentialSentence} My mission is to provide trusted, transparent advice that genuinely protects my clients' financial future.`;
  const homeDescription = isMeaningfulProfileText(advisor?.short_bio)
    ? advisor.short_bio.trim()
    : generatedHomeDescription;
  const achievementCards = publicAchievements.map((achievement) => ({
    id: achievement.id,
    icon: achievement.icon || "ðŸ†",
    title: achievement.title,
    description:
      achievement.description ||
      achievement.organisation ||
      "Achievement added",
    highlightText: achievement.achievement_year || "",
  }));
  const journeySections = buildJourneySections(publicJourney);

  const [isOpen, setIsOpen] = useState(true);
  const footerheadings = [
    {
      name: "Home",
      isvisible: true
    },
    {
      name: "Journey",
      isvisible: advisor?.ispublic_professional
    },
    {
      name: "Service",
      isvisible: advisor?.ispublic_services
    },
    {
      name: "Achievements",
      isvisible: advisor?.ispublic_achievements
    },
    {
      name: "Gallery",
      isvisible: advisor?.ispublic_gallery
    },
    {
      name: "Testimonials",
      isvisible: advisor?.ispublic_testimonials
    },
  ];

  const [activeTab, setActiveTab] = useState("Home");

  const item = {
    title: "Life Insurance",
    subtitle: "LIC of India â€¢ 14+ years",
    icon: <ShieldCheck className="w-5 h-5 text-blue-500" />,
    timeline: [
      {
        year: "2024 - PRESENT",
        role: "Senior Development Officer",
        company: "LIC of India â€¢ Nellore Branch",
      },
      {
        year: "2019 - 2024",
        role: "LIC Advisor â€“ MDRT Qualifier",
        company: "LIC of India",
      },
      {
        year: "2015 - 2019",
        role: "Insurance Advisor",
      },
    ],
  };

  const companies = [
    {
      icon: <CiBank />,
      data: "Quick Response",

    },
    {
      icon: <BiSolidCapsule />,
      data: "Best Policy Advice",
    },
    {
      icon: <PiHospitalBold />,
      data: "Great Experience",
    },
  ];
  const router = useRouter();

  const actions = [
    {
      label: "Recommendations",
      icon: <AiOutlineLike />,
      modal: MODALS.RECOMMEND,
      disabled: true,
    },
    {
      label: "Testimonials",
      icon: <BsChatSquare />,
      modal: MODALS.TESTIMONIAL,
      disabled: true,
    },
    { label: "Share", icon: <BsShare />, modal: MODALS.SHARE },
    {
      label: "QR Code",
      icon: <IoQrCode />,
      modal: MODALS.QR,
      disabled: !canDownloadQr,
      title: "Gold plan required for QR download",
    },
  ];


  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [rating, setRating] = useState(0);
  const [recommendLoading, setRecommendLoading] = useState(false);

  // ✅ Validation + Submit

  const [selectedReasons, setSelectedReasons] = useState([]);
  // const [mobile, setMobile] = useState("");
  // const [authLoading, setLoading] = useState(false);

  const reasonsList = [
    "Helpful & Honest",
    "Expert Knowledge",
    "Quick Response",
    "Best Policy Advice",
    "Trustworthy",
    "Great Experience",
  ];

  // ✅ toggle selection
  const toggleReason = (reason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason],
    );
  };

  // ✅ submit
  const handleRecommend = async () => {
    if (!advisorProfileId) {
      toast.error("Advisor profile is not available");
      return;
    }

    if (selectedReasons.length === 0) {
      toast.error("Please select at least one reason");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error("Enter valid 10 digit mobile number");
      return;
    }

    try {
      setRecommendLoading(true);

      // 🔥 replace with real API
      const response = await fetch("/api/customer/recommendation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          advisor_id: advisorProfileId,
          mobile_number: mobile,
          recommendations: selectedReasons,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "Something went wrong");
      }

      toast.success(result?.message || "Recommendation submitted");

      // reset
      setSelectedReasons([]);
      setMobile("");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setRecommendLoading(false);
    }
  };




  return (
    <div className="bg-[#F8F6F1]">

      <div className="w-full flex flex-col gap-4 p-4 sm:p-6 xl:px-[15px] ">
        <div className="flex flex-col lg:flex-row pt-6 w-full gap-4">
          {/* left Portion */}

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
              {/* profile circle */}
              {authLoading ? (
                <span className="absolute bottom-[-30px] md:bottom-[-35px] left-4 md:left-[30px] z-10">
                  <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 md:h-22 md:w-22 rounded-full" />
                </span>
              ) : (
                <span className="absolute bottom-[-30px] left-4 z-10 h-16 w-16 rounded-full md:bottom-[-35px] md:left-[30px] sm:h-20 sm:w-20 md:h-22 md:w-22">
                  <span className="relative block h-full w-full overflow-hidden rounded-full bg-[#0A4A4A] text-white ring-[3px] ring-white">
                    {user?.selfie_url ? (
                      <Image
                        src={user.selfie_url}
                        alt="User profile"
                        fill
                        sizes="(min-width: 768px) 88px, (min-width: 640px) 80px, 64px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-2xl">
                        {/* fallback (initial or icon) */}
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
            {/* Advisor Details */}
            {authLoading ? (
              <div className="px-4 md:px-6">
                {/* Header */}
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

                {/* Intro Video */}
                <div className="mt-6 px-[29px]">
                  <Skeleton className="h-16 w-full rounded-lg" />
                </div>

                {/* About Tags */}
                <div className="mt-4 px-[29px] flex gap-2">
                  <Skeleton className="h-7 w-28 rounded-full" />
                  <Skeleton className="h-7 w-32 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                </div>

                {/* Score Card */}
                <div className="mt-4 px-[29px]">
                  <Skeleton className="h-20 w-full rounded-lg" />
                </div>

                {/* Summary Grid */}
                <div className="mt-4 px-[29px] grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-lg" />
                  ))}
                </div>

                {/* Actions */}
                <div className="mt-4 px-[29px] grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-10 rounded-lg" />
                  ))}
                </div>

                {/* Download Button */}
                <div className="mt-3 px-[29px]">
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>
            ) : (
              <>
                <div className="px-4 md:px-6 md:flex justify-between">
                  <span className="flex flex-col gap-1">
                    <p className="text-[#111827] text-[18px] sm:text-[20px] md:text-[24px] font-bold leading-normal font-cormorant">
                      {user?.name}
                    </p>
                    <span className="flex gap-2 items-center">
                      <FiCheckCircle className="text-[#0A4A4A]" />
                      <p className="">Identity Verified</p>
                    </span>
                    <p className="text-gray-700 text-[10px] sm:text-xs md:text-xs font-normal leading-4 font-poppins">
                      {`${user?.profession} • ${user?.city}`}
                    </p>

                    {/* <p className="text-teal-950 text-[clamp(8px,1vw,12px)] font-medium leading-4 font-poppins">
                  Life Insurance · Health Insurance
                </p> */}
                  </span>
                  <span className="text-teal-950 text-[clamp(8px,1vw,12px)] font-medium leading-4 font-poppins pr-6 flex flex-col gap-3">
                    {(serviceLabels.length ? serviceLabels.slice(0, 2) : ["Insurance"]).map(
                      (item, index) => (
                        <p
                          key={index}
                          className="flex p-[10px] gap-1 bg-[#E0F4F3] rounded-full gap-2"
                        >
                          <FaBuilding /> {item}
                        </p>
                      ),
                    )}
                  </span>
                </div>
                {/* intro video */}
                <div className="pr-[30px] pl-[29px]">
                  <div className="bg-amber-200 w-full  pl-[20px] pr-[23px] py-[9px] mt-[24px] bg-gradient-to-r from-[#022927] to-[#053F40] rounded-lg">
                    <span
                      className="flex gap-5 h-full cursor-pointer"
                      onClick={handleOpenIntroVideo}
                    >
                      <FaRegCirclePlay
                        size={40}
                        className="flex justify-center text-white items-center"
                      />
                      <span className="flex flex-col justify-between w-full">
                        <span className="flex gap-1 text-[#F8F6F1] text-[10px] text-xs sm:text-sm font-medium leading-4 font-poppins">
                          <IoIosPlay />
                          Watch Intro Video
                        </span>
                        <p className="text-[#82ADAD] text-[10px] sm:text-xs font-normal leading-4 font-poppins">
                          {(user?.name || "Advisor")} introduces themselves
                        </p>
                      </span>
                    </span>
                  </div>
                </div>
                {/* verified fields */}
                <div className="pl-[29px] pr-4 md:pr-[40px] mt-[16px]">
                  <div className="flex gap-2 items-center flex-wrap">
                    {showFoundingAdvisorBadge ? (
                        <FoundingAdvisorBadge className="shrink-0" />
                      ) : null}
                    {aboutData.map((data, index) => (
                      <span
                        key={index}
                        className="h-[28px] md:gap-[8px] flex items-center text-[clamp(8px,1vw,12px)] p-[10px] text-teal-950 font-semibold leading-normal font-poppins rounded-2xl bg-[#E8F1EE]"
                      >
                        <CiBank />
                        {data}
                      </span>
                    ))}
                  </div>
                  <div className="rounded-lg border border-[#E2E2E2] bg-[#F0F8F8] py-[12px] pl-[18px] pr-[34px] mt-[16px] ">
                    <span className="flex items-center gap-[11px] ">
                      <h2 className="text-teal-950 text-2xl font-bold leading-4 font-poppins">
                        {advisorScore.total}/{advisorScore.max}
                      </h2>
                      <span>⭐⭐⭐⭐</span>
                      <p className="text-gray-500 text-[10px] sm:text-xs md:text-xs font-semibold leading-normal font-poppins">
                        YVITY Credibility Score
                      </p>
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
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                    {summaryData.map((item, index) => (
                      <div
                        key={index}
                        className="w-full px-4 sm:px-6 py-3 
      flex flex-col justify-center border rounded-md bg-[#F0F8F8] cursor-pointer rounded-lg border border-[#E2E2E2] bg-[#F0F8F8]"
                      >
                        {/* count */}
                        <span className="text-heading text-center font-poppins text-base font-bold leading-[16px]">
                          {item.count}
                        </span>

                        {/* label */}
                        <span className="pt-1 text-secondaryLabel text-center font-poppins text-xs font-semibold">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                    {actions.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        disabled={item.disabled}
                        title={
                          item.disabled
                            ? "Advisors cannot submit testimonials or recommendations for themselves"
                            : undefined
                        }
                        className={`px-3 py-2 rounded-md 
      flex items-center justify-center 
      text-xs sm:text-sm font-medium 
      transition flex items-center gap-2 rounded-lg border border-[#E2E2E2] bg-[#F0F8F8] ${item.disabled
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer hover:bg-teal-950 hover:text-white"
                          }`}
                        onClick={() => {
                          if (!item.disabled && item.modal) {
                            setActiveModal(item.modal);
                          }
                        }}
                      >
                        <span>{item.icon}</span>
                        {item.label}
                      </button>
                    ))}

                    {/* Full width button */}
                    <button
                      className="min-h-[45px] sm:min-h-[50px] 
    col-span-1 sm:col-span-2 
    bg-black text-white rounded-md 
    flex items-center gap-2 justify-center 
    text-xs sm:text-sm font-semibold 
    hover:bg-gray-800 transition mb-[19px] xl:mb-[39px] cursor-pointer"
                    >
                      <TbDownload />
                      Download PDF Profile
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          {/* Right potion */}
          <div className="flex flex-col gap-4 lg:justify-between w-full lg:w-[320px]">
            {/* R1 */}
            {authLoading ? (
              <div className="w-full py-6 px-[17px] flex flex-col gap-3 rounded-2xl bg-white shadow-soft">
                {/* Heading */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-32 rounded-md" />
                </div>

                {/* Buttons */}
                <div className="flex flex-col gap-2 mt-2">
                  <Skeleton className="w-full h-[44px] rounded-lg" />
                  <Skeleton className="w-full h-[44px] rounded-lg" />
                  <Skeleton className="w-full h-[44px] rounded-lg" />
                </div>
              </div>
            ) : (
              <div className="w-full py-6 px-[17px] flex flex-col gap-3 rounded-2xl bg-white shadow-soft">
                {/* Heading */}
                <span className="text-[16px] font-bold text-[#111827] font-poppins flex items-center gap-2">
                  <span>
                    <MdCall className="text-[#DC2020]" />
                  </span>
                  Contact Advisor
                </span>

                {/* Buttons container */}
                <div className="flex flex-col gap-2 flex-1">
                  <button
                    onClick={handleCallAdvisor}
                    className="w-full text-[clamp(8px,1vw,12px)] px-[23px] py-[14px] font-medium rounded-lg bg-[#0A4A4A] flex gap-2 items-center justify-center text-white cursor-pointer"
                  >
                    <IoIosCall size={18} />

                  </button>

                  <button
                    onClick={handleWhatsappAdvisor}
                    className="w-full text-[clamp(8px,1vw,12px)] px-[23px] py-[14px] font-medium rounded-lg bg-[#26D367] flex gap-2 items-center justify-center text-white cursor-pointer"
                  >
                    <FaWhatsapp size={18} />

                  </button>

                  <button
                    onClick={handleEmailAdvisor}
                    className="w-full text-[clamp(8px,1vw,12px)] px-[23px] py-[14px] bg-white flex gap-2 items-center justify-center rounded-lg border border-[#E8F4F4] text-primary-900 font-poppins text-xs font-semibold cursor-pointer"
                  >
                    <TbMail size={18} />

                  </button>
                </div>
              </div>
            )}

            {/* R2 */}
            {authLoading ? (
              <div className="w-full px-[17px] py-[23px] flex flex-col gap-[15px] rounded-2xl bg-white shadow-soft">
                {/* Heading */}
                <div className="flex items-center gap-[15px]">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-28 rounded-md" />
                </div>

                {/* Stats list */}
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
                {/* Heading */}
                <span className="text-[var(--headings-important-text)] text-[16px] font-bold font-poppins leading-normal flex items-center gap-[15px]">
                  <span>
                    <MdBarChart />
                  </span>
                  Quick Stats
                </span>

                <div className="flex flex-col flex-1 gap-2">
                  {statsData.map((item, index) => (
                    <div
                      key={index}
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

            {/* R3 */}
            {authLoading ? (
              <div className="w-full py-[23px] pl-[20px] pr-[53px] flex flex-col gap-3 rounded-2xl bg-white shadow-soft">
                {/* Heading */}
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-28 rounded-md" />
                </div>

                {/* Details */}
                <div className="flex flex-col gap-2 mt-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Skeleton className="h-4 w-4 rounded-full" />
                      <Skeleton className="h-3 w-40 rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full py-[23px] pl-[20px] pr-[53px] flex flex-col gap-3 rounded-2xl bg-white shadow-soft">
                {/* Heading */}
                <span className="text-[var(--headings-important-text)] text-[16px] font-bold font-poppins leading-normal flex items-center gap-2">
                  <span>
                    <TbAlertSquareFilled className="text-[#57A5F4]" />
                  </span>
                  Profile Info
                </span>

                {/* Details */}
                <div className="flex flex-col gap-2">
                  {stats.map((item, index) => (
                    <span
                      key={index}
                      className="flex flex-wrap gap-2 items-center text-[12px] font-normal text-[#6B7280] font-nunito leading-[16px]"
                    >
                      <span>{item.icon}</span>
                      {item.data}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {/* second layer */}
        <div className="rounded-2xl bg-white shadow-soft">
          <div className="border-b border-[#E8F4F4] border-highlights rounded-t-2xl flex overflow-x-auto no-scrollbar md:pl-10">
            {authLoading
              ? [1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="p-[10px]">
                  <Skeleton className="h-4 w-20 rounded-md" />
                </div>
              ))
              : footerheadings.map((heading, index) => (
                heading.isvisible && (
                  <button
                    key={index}
                    onClick={() => setActiveTab(heading.name)}
                    className="relative font-poppins p-[10px] text-center text-[clamp(10px,1vw,14px)] cursor-pointer text-sm font-bold"
                  >
                    <span
                      className={`${activeTab === heading.name
                        ? "text-primary-900"
                        : "text-gray-400"
                        }`}
                    >
                      {heading.name}
                    </span>

                    {/* Animated underline */}
                    {activeTab === heading.name && (
                      <motion.div
                        layoutId="footerTabUnderline"
                        className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-primary-900 rounded-full"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                      />
                    )}
                  </button>
                )
              ))}
          </div>

          {/* Dynamic content */}
          <div className="pt-[20px] px-4 xl:pl-[40px] xl:pr-[240px] pb-[36px] flex flex-col gap-2">
            {authLoading ? (
              <>
                {/* Paragraph */}
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-[90%] rounded-md" />
                <Skeleton className="h-4 w-[80%] rounded-md" />

                {/* Section heading */}
                <Skeleton className="h-4 w-40 mt-3 rounded-md" />

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-28 rounded-full" />
                  ))}
                </div>

                {/* Another section */}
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
                      {/* === About Section === */}
                      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-2">
                        <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                          About
                        </h3>
                        <p className="text-[#6B7280] font-nunito text-sm font-normal leading-6">
                          {homeDescription}
                        </p>
                      </div>

                      {/* === Companies Associated Section === */}
                      {companyNames.length > 0 && (
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                          <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                            Companies Associated
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            {(companyNames.length ? companyNames : ["No companies added"]).map((company, index) => (
                              <span
                                key={index}
                                className="px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold font-poppins text-gray-800 rounded-xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-shadow cursor-default"
                              >
                                {company}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* === Latest Achievements Section === */}
                      {advisor?.ispublic_achievements && achievementCards.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Achievements
                            </h3>
                            {achievementCards.length > 3 && (
                              <button
                                onClick={() => setActiveTab("Achievements")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {achievementCards.slice(0, 3).map((achievement) => (
                              <div key={achievement.id} className="min-w-[180px] sm:min-w-[220px]">
                                <LatestAchievementCard
                                  data={achievement}
                                  ShowActions={false}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* === Latest Testimonials Section === */}
                      {advisor?.ispublic_testimonials && publicTestimonials.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Testimonials
                            </h3>
                            {publicTestimonials.length > 3 && (
                              <button
                                onClick={() => setActiveTab("Testimonials")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {publicTestimonials.slice(0, 2).map((testimonial, idx) => (
                              <div
                                key={testimonial.id || idx}
                                className="min-w-[180px] sm:min-w-[200px] flex-shrink-0 flex-1 bg-white p-4 rounded-2xl border border-[#E2E2E2] flex flex-col gap-2"
                              >
                                {(testimonial.testimonial_type || testimonial.type) === "audio" ? (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">Audio</span>
                                    {testimonial.media_url ? (
                                      <audio controls className="w-full h-8 my-auto" src={testimonial.media_url} />
                                    ) : (
                                      <div className="flex flex-col items-center my-auto gap-1">
                                        <span className="text-2xl text-[#0A4A4A]">&#9654;</span>
                                        <span className="text-xs text-gray-400">No audio provided</span>
                                      </div>
                                    )}
                                  </>
                                ) : (testimonial.testimonial_type || testimonial.type) === "video" ? (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">Video</span>
                                    {testimonial.media_url ? (
                                      <video controls className="w-full h-[100px] rounded-md object-cover bg-black mt-1">
                                        <source src={testimonial.media_url} type="video/mp4" />
                                      </video>
                                    ) : (
                                      <div className="flex flex-col items-center my-auto gap-1">
                                        <FaPlayCircle className="text-2xl text-[#0A4A4A]" />
                                        <span className="text-xs text-gray-400">No video provided</span>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <span className="text-xs font-medium text-[#0A4A4A] bg-[#E8F4F4] px-2 py-0.5 rounded-full self-end">Text</span>
                                    <p className="text-gray-600 text-xs leading-5 line-clamp-3 font-nunito my-auto">
                                      {testimonial.content || testimonial.message || ""}
                                    </p>
                                  </>
                                )}
                                <div className="flex items-center gap-1 mt-auto">
                                  <span className="text-yellow-500 text-sm">{"★".repeat(testimonial.testimonial_rating || testimonial.rating || 5)}</span>
                                  <span className="text-xs text-gray-500 ml-1">
                                    - {testimonial.name || ""}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* === Latest Services Section === */}
                      {advisor?.ispublic_services && publicServices.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Services
                            </h3>
                            {publicServices.length > 2 && (
                              <button
                                onClick={() => setActiveTab("Service")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <ServiceSection data={publicServices.slice(0, 2)} ShowActions={false} />
                          </div>
                        </div>
                      )}

                      {/* === Specialization Section === */}
                      {(specializationNames.length > 0 || serviceLabels.length > 0) && (
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                          <h3 className="text-[14px] sm:text-[16px] font-bold text-gray-900 font-poppins">
                            Specialization
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            {(specializationNames.length ? specializationNames : serviceLabels).map((specialization, index) => (
                              <span
                                key={index}
                                className="px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold font-poppins text-gray-800 rounded-xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-shadow cursor-default"
                              >
                                {specialization}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* === Latest Journey Section === */}
                      {advisor?.ispublic_professional && journeySections.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Professional Journey
                            </h3>
                            {journeySections.length > 1 && (
                              <button
                                onClick={() => setActiveTab("Journey")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          {journeySections.slice(0, 1).map((section) => (
                            <JourneySection
                              key={section.id}
                              data={{
                                ...section,
                                entries: section.entries.slice(0, 2),
                              }}
                              showActions={false}
                            />
                          ))}
                        </div>
                      )}

                      {/* === Latest Gallery Section === */}
                      {advisor?.ispublic_gallery && publicGallery.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Gallery
                            </h3>
                            {publicGallery.length > 3 && (
                              <button
                                onClick={() => setActiveTab("Gallery")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                            {publicGallery.slice(0, 3).map((item) => (
                              <GalleryItem
                                key={item.id}
                                data={item}
                                showActions={false}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : activeTab === "Service" && advisor?.ispublic_services ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Life Insurance Card */}
                      <ServiceSection data={publicServices} ShowActions={false} />
                    </div>
                  ) : activeTab === "Achievements" && advisor?.ispublic_achievements ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {achievementCards.map((achievement) => (
                        <AchievementCard
                          key={achievement.id}
                          data={achievement}
                          ShowActions={false}
                        />
                      ))}
                    </div>
                  ) : activeTab === "Gallery" && advisor?.ispublic_gallery ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                      {publicGallery.map((item) => (
                        <GalleryItem
                          key={item.id}
                          data={item}
                          showActions={false}
                        />
                      ))}
                    </div>
                  ) : activeTab === "Testimonials" && advisor?.ispublic_testimonials ? (
                    <Testimonials_filters
                      showActions={false}
                      testimonials={publicTestimonials}
                      allTestimonials={publicTestimonials}
                    />
                  ) : activeTab === "Journey" && advisor?.ispublic_professional ? (
                    journeySections.map((section) => (
                      <JourneySection
                        key={section.id}
                        data={section}
                        showActions={false}
                      />
                    ))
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

      {activeModal === MODALS.TESTIMONIAL && (
        <GiveTestimonialModal
          open={activeModal}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === MODALS.QR && (
        <ModalWrapper onClose={() => setActiveModal(null)}>
          <div className="w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <span className="flex items-center gap-2 font-semibold text-gray-800">
                QR Code
              </span>

              <button
                onClick={() => setActiveModal(null)}
                className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full cursor-pointer"
              >
                <IoClose size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex flex-col items-center px-6 py-6 gap-5">
              {/* QR */}
              <div
                ref={qrRef}
                className="bg-gray-100 p-4 rounded-2xl w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] flex items-center justify-center"
              >
                <QRCodeCanvas
                  value={publicProfileUrl || publicProfilePath}
                  size={180}
                  level={advisorQrCodeLevel}
                  imageSettings={advisorQrCodeImageSettings}
                />
              </div>

              {/* Info */}
              <div className="text-center">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {user?.name || "Advisor"}
                </h2>
                <p className="text-sm text-gray-500 break-all">
                  {publicProfileLabel || publicProfilePath || "Profile link unavailable"}
                </p>
              </div>

              {/* Button */}
              <button
                onClick={downloadQR}
disabled={!canDownloadQr}
                className={`w-full sm:w-[80%] py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] ${
                  canDownloadQr
                    ? "bg-[#0a4d4a] hover:bg-[#073a38] text-white cursor-pointer"
                    : "bg-[#D1D5DB] text-[#6B7280] cursor-not-allowed"
                }`}
                >
                Download QR →
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}
      {activeModal === MODALS.RECOMMEND && (
        <ModalWrapper onClose={() => setActiveModal(null)}>
          {/* 1. Removed max-h and overflow-y-auto to stop scrolling.
      2. Set width to max-w-lg and height to auto for a tight fit.
    */}
          <div className="bg-white rounded-[2.5rem] shadow-xl w-[calc(100vw-2rem)] sm:w-full max-w-lg overflow-hidden border border-gray-100 h-auto">
            {/* Header - Reduced vertical padding slightly for better fit */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-2xl">👍</span>
                <h2 className="text-xl font-bold text-slate-900">
                  Recommend Advisor
                </h2>
              </div>

              <button
                onClick={() => setActiveModal(null)}
                className="text-gray-400 hover:text-gray-600 bg-gray-100 p-1.5 rounded-full transition-colors"
              >
                <IoClose size={20} />
              </button>
            </div>

            {/* Body - Adjusted gap and padding for vertical efficiency */}
            <div className="p-7 space-y-5">
              <p className="text-slate-500 text-[1.05rem]">
                Why do you recommend {user?.name || "this advisor"}?
              </p>

              {/* Grid remains responsive but compact */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => toggleReason("Helpful & Honest")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Helpful & Honest")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }
  `}
                >
                  <span className="text-xl">🤝</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Helpful & Honest
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Expert Knowledge")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Expert Knowledge")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }
  `}
                >
                  <span className="text-xl">🏆</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Expert Knowledge
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Quick Response")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Quick Response")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }`}
                >
                  <span className="text-xl text-orange-500">⚡</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Quick Response
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Best Policy Advice")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Best Policy Advice")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }`}
                >
                  <span className="text-xl">💯</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Best Policy Advice
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Trustworthy")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Trustworthy")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }`}
                >
                  <span className="text-xl text-blue-400">🛡️</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Trustworthy
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Great Experience")}
                  className={`flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 border rounded-3xl transition-all group
    ${selectedReasons.includes("Great Experience")
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
                    }`}
                >
                  <span className="text-xl">😊</span>
                  <span className="text-slate-600 font-bold text-[0.8rem] group-hover:text-emerald-800">
                    Great Experience
                  </span>
                </button>
              </div>

              {/* Input Section */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800 text-base">
                  Mobile (OTP Verification){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="10 digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-gray-100 rounded-2xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Action Button */}
              <button
                onClick={handleRecommend}
                disabled={recommendLoading}
                className="w-full bg-[#0a4d4a] hover:bg-[#073a38] text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
              >
                {recommendLoading ? "Submitting..." : "Submit"}
                <FiArrowRight size={18} />
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}
      {activeModal === MODALS.SHARE && (
        <ModalWrapper onClose={() => setActiveModal(null)}>
          <div className="w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl">
            <div className="bg-white rounded-[2.5rem] shadow-xl w-full max-w-lg overflow-hidden border border-gray-100">
              {/* Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="text-slate-800 text-xl">
                    <FiUpload />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Share Profile
                  </h2>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="text-gray-400 hover:text-gray-600 bg-cyan-50/50 p-1.5 rounded-full transition-colors"
                >
                  <IoClose size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {/* WhatsApp */}
                <button
                  onClick={handleShareOnWhatsApp}
                  className="cursor-pointer w-full flex items-center gap-4 p-4 bg-[#e9f7ef] rounded-2xl border border-transparent hover:border-emerald-200 transition-all text-left"
                >
                  <div className="bg-black text-white p-2 rounded-full">
                    <FaWhatsapp size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Whatsapp</h3>
                    <p className="text-sm text-slate-500">Share via WhatsApp</p>
                  </div>
                </button>

                {/* Email */}
                <button
                  onClick={handleShareByEmail}
                  className="cursor-pointer w-full flex items-center gap-4 p-4 bg-[#eff4ff] rounded-2xl border border-transparent hover:border-blue-200 transition-all text-left"
                >
                  <div className="bg-white border border-gray-200 p-2 rounded-lg text-slate-700">
                    <MdOutlineMail size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Email</h3>
                    <p className="text-sm text-slate-500">Share via Email</p>
                  </div>
                </button>

                {/* SMS */}
                <button
                  onClick={handleShareBySms}
                  className="cursor-pointer w-full flex items-center gap-4 p-4 bg-[#e9f7ef] rounded-2xl border border-transparent hover:border-emerald-200 transition-all text-left"
                >
                  <div className="bg-black text-white p-2 rounded-full">
                    <MdSms size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">SMS</h3>
                    <p className="text-sm text-slate-500">Share via SMS</p>
                  </div>
                </button>

                {/* Facebook */}
                <button
                  onClick={handleShareOnFacebook}
                  className="cursor-pointer w-full flex items-center gap-4 p-4 bg-[#eff4ff] rounded-2xl border border-transparent hover:border-blue-200 transition-all text-left"
                >
                  <div className="bg-white border border-gray-200 p-2 rounded-lg text-slate-700">
                    <FaFacebookF size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Facebook</h3>
                    <p className="text-sm text-slate-500">Share on Facebook</p>
                  </div>
                </button>

                {/* Copy Link */}
                <button
                  onClick={handleCopyProfileLink}
                  className="cursor-pointer w-full flex items-center gap-4 p-4 bg-[#e9f7ef] rounded-2xl border border-transparent hover:border-emerald-200 transition-all text-left"
                >
                  <div className="bg-white border border-gray-200 p-2 rounded-lg text-slate-400 rotate-45">
                    <FaLink size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">
                      Copy Profile Link
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {publicProfileLabel || publicProfilePath || "Profile link unavailable"}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
      {activeModal === MODALS.VIDEO && (
        <ModalWrapper onClose={() => setActiveModal(null)}>
          <div className="flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] shadow-xl w-full max-w-2xl overflow-hidden border border-gray-100">
              {/* Header */}
              <div className="flex items-center justify-between px-8 py-5">
                <div className="flex items-center gap-3">
                  <div className="text-slate-800 text-xl">
                    <MdVideoCameraFront />

                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Intro Video
                  </h2>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="text-gray-400 hover:text-gray-600 bg-cyan-50/50 p-1.5 rounded-full transition-colors cursor-pointer"
                >
                  <IoClose size={20} />
                </button>
              </div>

              {/* Video Preview */}
              <div className="w-full aspect-video bg-[#f2f8f8] flex items-center justify-center relative overflow-hidden">
                {introVideoUrl ? (
                  <video
                    key={introVideoUrl}
                    className="h-full w-full bg-black object-cover"
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                  >
                    <source src={introVideoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
                    <FaPlay size={28} className="text-[#0a4d4a]" />
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-8 space-y-1">
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">
                  {introVideoTitle}
                </h3>
                <p className="text-slate-500 font-medium text-lg">
                  {introVideoSubtitle || "Advisor intro video"}
                </p>
                <h3 className="hidden text-2xl font-bold text-slate-900 leading-tight">
                  Krishna Mohan – Introduction
                </h3>
                <p className="hidden text-slate-500 font-medium text-lg">
                  Senior LIC Advisor • Nellore, AP
                </p>
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
};

export default PublicViewPage;
