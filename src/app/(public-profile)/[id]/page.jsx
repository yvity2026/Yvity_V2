"use client";
import ProgressBar from "@/app/components/ui/Progressionbar";
import {
  MdBarChart,
  MdOutlineRemoveRedEye,
  MdOutlinePeople,
  MdOutlineShare,
} from "react-icons/md";
import React, { useEffect, useState } from "react";
import {
  BsArrowRepeat,
  BsCalendarCheck,
  BsChatDots,
  BsChatSquare,
  BsFillInfoSquareFill,
  BsShare,
} from "react-icons/bs";
import {
  MdOutlineStarBorder,
  MdOutlineThumbUp,
  MdOutlineWorkOutline,
} from "react-icons/md";

import { CiBank, CiCalendar } from "react-icons/ci";
import {
  FaBuilding,
  FaFacebookF,
  FaLink,
  FaPlay,
  FaPlayCircle,
  FaShieldAlt,
  FaWhatsapp,
} from "react-icons/fa";
import { IoIosCall, IoIosPlay, IoMdCheckmarkCircle } from "react-icons/io";
import {
  MdAccessTime,
  MdCall,
  MdLocationPin,
  MdOutlineChevronLeft,
  MdOutlineMail,
  MdSms,
  MdVerified,
} from "react-icons/md";
import {
  TbAlertSquareFilled,
  TbDownload,
  TbMail,
  TbPillFilled,
} from "react-icons/tb";
import { useRouter } from "next/navigation";
import { ModalWrapper } from "@/app/components/layout/ModalWrapper";
import { IoClose, IoQrCode } from "react-icons/io5";
import {
  FiArrowRight,
  FiCheckCircle,
  FiShield,
  FiUpload,
} from "react-icons/fi";
import { QRCodeCanvas } from "qrcode.react";
import { AiOutlineLike } from "react-icons/ai";
import { FaRegCirclePlay } from "react-icons/fa6";
import { BiSolidCapsule } from "react-icons/bi";
import { PiHospitalBold } from "react-icons/pi";
import toast from "react-hot-toast";
import { ChevronDown, EyeOff, ShieldCheck } from "lucide-react";
import JourneySection from "@/components/features/advisor/professional-journey/journey-section";
// import { journeyData } from "@/app/advisor/professional-journey/page";
import AchievementCard from "@/components/features/advisor/achievements/achievement-card";
import Testimonials_filters from "@/components/features/advisor/Testimonials/Testimonials_filters";
import GalleryItem from "@/components/features/advisor/gallery/gallery-item";
import ServiceSection from "@/components/features/advisor/services/ServiceSection";
import { motion, AnimatePresence } from "framer-motion";
import Skeleton from "@/app/components/skeleton/Skeleton";
import Image from "next/image";
import { useParams } from "next/navigation";
import GiveTestimonialModal from "@/components/features/user/landing/modals/public-profile/GiveTestimonialModal";
import {
  advisorQrCodeImageSettings,
  advisorQrCodeLevel,
} from "@/lib/advisor/qrBranding";
import { useAdvisorAuth } from "@/context/AuthAdvisorContext";
import FloatingSaveButton from "@/components/ui/FloatingSaveButton";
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
    .map((item) => Number(item?.testimonial_rating ?? 0))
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
      count: `${groupedEntries.length} entr${
        groupedEntries.length === 1 ? "y" : "ies"
      }`,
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

const PublicProfilePage = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const qrRef = React.useRef(null);
  const hasRecordedViewRef = React.useRef(false);
  const params = useParams();
  const advisorId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [pageStatus, setPageStatus] = useState("loading");
  const [contactForm, setContactForm] = useState({
    name: "",
    message: "",
  });
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Get context functions for fetching public advisor data
  const {
    fetchPublicAdvisorServices,
    fetchPublicAdvisorTestimonials,
    fetchPublicAdvisorAchievements,
    fetchPublicAdvisorGallery,
    fetchPublicAdvisorJourney,
  } = useAdvisorAuth();

  // Public advisor data states
  const [publicServices, setPublicServices] = useState([]);
  const [publicTestimonials, setPublicTestimonials] = useState([]);
  const [publicAchievements, setPublicAchievements] = useState([]);
  const [publicGallery, setPublicGallery] = useState([]);
  const [publicJourney, setPublicJourney] = useState([]);

  // Loading state for public data
  const [publicDataLoading, setPublicDataLoading] = useState({
    services: false,
    testimonials: false,
    achievements: false,
    gallery: false,
    journey: false,
  });

  const MODALS = {
    TESTIMONIAL: "testimonial",
    RECOMMEND: "recommend",
    SHARE: "share",
    VIDEO: "video",
    QR: "qr",
  };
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
  const advisorPhone = String(
    user?.mobile || user?.mobile_number || "",
  ).replace(/\D/g, "");
  const advisorWhatsappPhone =
    advisorPhone.length === 10 ? `91${advisorPhone}` : advisorPhone;
  const advisorEmail = String(user?.email || "").trim();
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
  const introVideoUrl = hasGoldAccess ? advisor?.intro_url?.trim() || "" : "";
  const introVideoTitle = user?.name
    ? `${user.name} Introduction`
    : "Advisor Introduction";
  const introVideoSubtitle = [user?.profession, user?.city]
    .filter(Boolean)
    .join(" - ");

  const recordProfileStat = async (statsType) => {
    if (!advisorId || !statsType) return;

    try {
      await fetch(`/api/public/advisor/${advisorId}/stats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ statsType }),
      });
    } catch (error) {
      console.error(`Failed to record ${statsType} stat:`, error);
    }
  };

  /**
   * Fetch all public advisor data when advisorId changes
   */
  useEffect(() => {
    if (!advisorId || !advisor?.ispublic_profile) {
      hasRecordedViewRef.current = false;
      const timer = window.setTimeout(() => {
        setPublicServices([]);
        setPublicTestimonials([]);
        setPublicAchievements([]);
        setPublicGallery([]);
        setPublicJourney([]);
        setPublicDataLoading({
          services: false,
          testimonials: false,
          achievements: false,
          gallery: false,
          journey: false,
        });
      }, 0);

      return () => window.clearTimeout(timer);
    }

    const fetchAllPublicData = async () => {
      try {
        setPublicDataLoading({
          services: Boolean(advisor?.ispublic_services),
          testimonials: Boolean(advisor?.ispublic_testimonials),
          achievements: Boolean(advisor?.ispublic_achievements),
          gallery: Boolean(advisor?.ispublic_gallery),
          journey: Boolean(advisor?.ispublic_professional),
        });

        const [srvcs, tests, achvmts, gllry, jrny] = await Promise.all([
          advisor?.ispublic_services
            ? fetchPublicAdvisorServices(advisorId)
            : Promise.resolve([]),
          advisor?.ispublic_testimonials
            ? fetchPublicAdvisorTestimonials(advisorId)
            : Promise.resolve([]),
          advisor?.ispublic_achievements
            ? fetchPublicAdvisorAchievements(advisorId)
            : Promise.resolve([]),
          advisor?.ispublic_gallery
            ? fetchPublicAdvisorGallery(advisorId)
            : Promise.resolve([]),
          advisor?.ispublic_professional
            ? fetchPublicAdvisorJourney(advisorId)
            : Promise.resolve([]),
        ]);

        setPublicServices(srvcs);
        setPublicTestimonials(tests);
        setPublicAchievements(achvmts);
        setPublicGallery(gllry);
        setPublicJourney(jrny);
      } catch (error) {
        console.error("Failed to fetch public advisor data:", error);
      } finally {
        setPublicDataLoading({
          services: false,
          testimonials: false,
          achievements: false,
          gallery: false,
          journey: false,
        });
      }
    };

    fetchAllPublicData();
  }, [
    advisorId,
    advisor?.ispublic_profile,
    advisor?.ispublic_services,
    advisor?.ispublic_testimonials,
    advisor?.ispublic_achievements,
    advisor?.ispublic_gallery,
    advisor?.ispublic_professional,
    fetchPublicAdvisorServices,
    fetchPublicAdvisorTestimonials,
    fetchPublicAdvisorAchievements,
    fetchPublicAdvisorGallery,
    fetchPublicAdvisorJourney,
  ]);

  useEffect(() => {
    if (
      loading ||
      pageStatus !== "ready" ||
      !advisorId ||
      !advisor?.ispublic_profile ||
      hasRecordedViewRef.current
    ) {
      return;
    }

    hasRecordedViewRef.current = true;
    recordProfileStat("view");
  }, [loading, pageStatus, advisorId, advisor?.ispublic_profile]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleEditClick = (entry) => {
    setEditingEntry(entry);
    setIsEntryModalOpen(true);
  };

  const handleDeleteClick = (entry) => {
    setDeletingEntry(entry);
    setIsDeleteModalOpen(true);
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
    link.download = `${user?.name || "advisor"}-qr.png`;
    link.click();
  };

  const handleCallAdvisor = () => {
    if (!advisorPhone) {
      toast.error("Advisor mobile number is not available");
      return;
    }

    recordProfileStat("contact");
    window.location.href = `tel:${advisorPhone}`;
  };

  const handleWhatsappAdvisor = () => {
    if (!advisorWhatsappPhone) {
      toast.error("Advisor WhatsApp number is not available");
      return;
    }

    recordProfileStat("contact");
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

    recordProfileStat("contact");
    const subject = encodeURIComponent("Inquiry");
    const body = encodeURIComponent("Hello, I would like to connect.");
    window.location.href = `mailto:${advisorEmail}?subject=${subject}&body=${body}`;
  };

  const handleSendMessageToAdvisor = async () => {
    const senderName = String(contactForm.name || "").trim();
    const message = String(contactForm.message || "").trim();

    if (!user?.id || !advisor?.id) {
      toast.error("Advisor details are not available");
      return;
    }

    if (senderName.length < 2) {
      toast.error("Please enter your name");
      return;
    }

    if (message.length < 10) {
      toast.error("Please write a slightly longer message");
      return;
    }

    if (isSendingMessage) return;

    setIsSendingMessage(true);

    try {
      const res = await fetch("/api/customer/message-advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          advisorUserId: user.id,
          advisorProfileId: advisor.id,
          senderName,
          message,
          profileUrl: typeof window !== "undefined" ? window.location.href : "",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to send message");
      }

      recordProfileStat("contact");
      setContactForm({
        name: "",
        message: "",
      });
      toast.success("Message sent to advisor");
    } catch (error) {
      toast.error(error.message || "Unable to send message");
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleOpenIntroVideo = () => {
    if (!introVideoUrl) {
      toast.error("Intro video is not available");
      return;
    }

    setActiveModal(MODALS.VIDEO);
  };

  // const actions = [
  //   { label: "Recommendations" },
  //   { label: "Testimonials" },
  //   { label: "Share" },
  //   { label: "QR Code" },
  // ];

  const canShowServices = Boolean(advisor?.ispublic_services);
  const canShowProfessional = Boolean(advisor?.ispublic_professional);
  const canShowAchievements = Boolean(advisor?.ispublic_achievements);
  const canShowGallery = Boolean(advisor?.ispublic_gallery);
  const canShowTestimonials = Boolean(advisor?.ispublic_testimonials);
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

  const [isOpen, setIsOpen] = useState(true);
  const footerheadings = [
    {
      name: "Home",
      isvisible: true,
    },
    {
      name: "Journey",
      isvisible: advisor?.ispublic_professional,
    },
    {
      name: "Service",
      isvisible: advisor?.ispublic_services,
    },
    {
      name: "Achievements",
      isvisible: advisor?.ispublic_achievements,
    },
    {
      name: "Gallery",
      isvisible: advisor?.ispublic_gallery,
    },
    {
      name: "Testimonials",
      isvisible: advisor?.ispublic_testimonials,
    },
  ];

  const [activeTab, setActiveTab] = useState("Home");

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

  const safePublicJourney = Array.isArray(publicJourney) ? publicJourney : [];
  const publicJourneySections = buildJourneySections(safePublicJourney);

  const router = useRouter();

  const actions = [
    {
      label: "Recommend",
      icon: <AiOutlineLike />,
      modal: MODALS.RECOMMEND,
    },
    {
      label: "Give Testimonials",
      icon: <BsChatSquare />,
      modal: MODALS.TESTIMONIAL,
    },
    { label: "Share", icon: <BsShare />, modal: MODALS.SHARE },
    { label: "QR Code", icon: <IoQrCode />, modal: MODALS.QR },
  ];
  const [mobile, setMobile] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [rating, setRating] = useState(0);
  const [recommendLoading, setRecommendLoading] = useState(false);

  // ✅ Validation + Submit

  const [selectedReasons, setSelectedReasons] = useState([]);
  const [step, setStep] = useState("form"); // form | otp
  const [verificationToken, setVerificationToken] = useState(null);
  const [otp, setOtp] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const normalizedBaseUrl =
    typeof window !== "undefined"
      ? window.location.origin.replace(/\/+$/, "")
      : "";
  const publicProfilePath = `/${advisor?.profile_slug || advisorId}`;
  const profileUrl =
    normalizedBaseUrl && publicProfilePath
      ? `${normalizedBaseUrl}${publicProfilePath}`
      : publicProfilePath;
  const profileUrlLabel = profileUrl
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
  const shareTrackingPayload = {
    profileId: advisor?.id,
    advisorId: advisor?.advisor_id || user?.id,
    pageSource: "public-slug",
  };

  const handleShareOnWhatsApp = () => {
    if (!profileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "whatsapp",
    });
    window.open(
      `https://wa.me/?text=${encodeURIComponent(profileUrl)}`,
      "_blank",
    );
  };

  const handleShareByEmail = () => {
    if (!profileUrl) {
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
      )}&body=${encodeURIComponent(profileUrl)}`,
      "_blank",
    );
  };

  const handleShareBySms = () => {
    if (!profileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "sms",
    });
    openSmsShare(profileUrl);
  };

  const handleShareOnFacebook = () => {
    if (!profileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "facebook",
    });
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileUrl)}`,
      "_blank",
    );
  };

  const handleCopyProfileLink = async () => {
    if (!profileUrl) {
      toast.error("Profile link is not available");
      return;
    }

    recordProfileShare({
      ...shareTrackingPayload,
      shareChannel: "copy",
    });
    try {
      await navigator.clipboard.writeText(profileUrl);
      toast.success("Profile link copied");
    } catch (error) {
      window.prompt("Copy this link:", profileUrl);
    }
  };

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
  const handleSubmit = async () => {
    if (selectedReasons.length === 0) {
      toast.error("Select at least one reason");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error("Enter valid mobile number");
      return;
    }

    try {
      setSubmitLoading(true);

      const res = await fetch("/api/customer/recommendation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          advisor_id: advisor?.advisor_id,
          mobile_number: mobile,
          recommendations: selectedReasons,
        }),
      });

      const data = await res.json();

      // ✅ Case 1: OTP required
      if (data.require_otp) {
        setVerificationToken(data.verification_token); // 🔥 IMPORTANT
        setStep("otp");
        toast.success("OTP sent to your mobile");
        return;
      }

      // ✅ Case 2: Success
      if (res.ok) {
        toast.success("Recommendation submitted 🎉");
        setActiveModal(null);
        return;
      }

      throw new Error(data.error);
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setSubmitLoading(false);
    }
  };

  //verify otp :
  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter valid 6-digit OTP");
      return;
    }

    try {
      setSubmitLoading(true);

      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mobile_number: mobile,
          otp_code: otp,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      // ✅ Save token
      setVerificationToken(data.verification_token);

      toast.success("OTP verified");

      // ✅ Retry submission automatically
      await handleSubmit();
    } catch (err) {
      toast.error(err.message || "OTP failed");
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    if (otp.length === 6 && !submitLoading) {
      const timer = window.setTimeout(() => {
        handleVerifyOtp();
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [otp, submitLoading]);

  useEffect(() => {
    if (!advisorId) return;

    const fetchAdvisor = async () => {
      try {
        setLoading(true);
        setPageStatus("loading");
        const res = await fetch(`/api/customer/advisor/${advisorId}`, {
          method: "GET",
          cache: "no-store",
        });
        const result = await res.json();

        if (!res.ok) {
          if (res.status === 403) {
            setProfile(null);
            setPageStatus("private");
            return;
          }

          if (res.status === 404) {
            setProfile(null);
            setPageStatus("not-found");
            return;
          }

          throw new Error(result?.error || "Failed to load advisor profile");
        }

        setProfile(result?.data);
        setPageStatus("ready");
      } catch (error) {
        console.error("Advisor fetch failed:", error);
        setProfile(null);
        setPageStatus("error");
      } finally {
        setLoading(false);
      }
    };

    fetchAdvisor();
  }, [advisorId]);

  const profileServices =
    canShowServices && publicServices.length
      ? publicServices
      : canShowServices && Array.isArray(advisor?.services)
        ? advisor.services
        : [];
  const serviceLabels = getServiceLabels(profileServices);
  const serviceLabelText = serviceLabels.join(", ");
  const serviceExperienceYears = calculateTotalExperienceYears(profileServices);
  const serviceClientCount = calculateTotalClients(profileServices);
  const companyNames = [
    ...new Set(
      profileServices.map((service) => service?.company).filter(Boolean),
    ),
  ];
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

  const displayCompanyItems = companyNames.length
    ? companyNames
    : companies.map((company) => company.data);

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

  // ADD THE VARIABLES HERE INSTEAD:
  const maxLength = 130;
  const descriptionText = homeDescription || "-";
  const isLongText = descriptionText.length > maxLength;

  const aboutData = [
    // ...serviceLabels.slice(0, 2),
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
      icon: <MdOutlineWorkOutline />,
      label: "Yrs Exp",
    },
    {
      count: `${canShowTestimonials ? profileSummary.testimonials || 0 : 0}`,
      label: "Reviews",
      icon: <MdOutlineStarBorder />,
    },
    {
      count: `${profileSummary.recommendations || 0}`,
      label: "Recomnds",
      icon: <MdOutlineThumbUp />,
    },
    {
      count: `${canShowServices ? serviceClientCount : 0}`,
      label: "Happy Clients",
      icon: <MdOutlinePeople />,
    },
  ];

  useEffect(() => {
    if (!activeModal) {
      const timer = window.setTimeout(() => {
        setStep("form");
        setOtp("");
        setVerificationToken(null);
        setSelectedReasons([]);
        setMobile("");
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [activeModal]);

  const stats = [
    {
      icon: <MdLocationPin />,
      data: profile?.city || "Nellore, Andhra Pradesh",
    },
    {
      icon: <CiCalendar />,
      data: `Member since ${formatDate(profile?.created_at)}`,
    },
    {
      icon: <FiShield />,
      data: advisor?.is_verified
        ? "IRDAI License Verified"
        : "Verification Pending",
    },
    {
      icon: <BsArrowRepeat />,
      data: `Last updated ${getDaysAgo(profile?.updated_at)}`,
    },
  ];

  const handleSaveComplete = (savedProfile) => {
    return savedProfile;
  };

  const handleRemoveComplete = (removedProfile) => {
    return removedProfile;
  };

  if (!loading && pageStatus === "private") {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#f8f6f1_0%,#eef6f5_100%)]">
        <header className="h-[60px] bg-[#0A4A4A] w-full shadow-md">
          <button
            type="button"
            className="flex items-center px-4 sm:px-6 md:pl-10 md:py-[18px] cursor-pointer text-gray-200 hover:text-white"
            onClick={() => router.back()}
          >
            <MdOutlineChevronLeft />
            Back
          </button>
        </header>
        <div className="px-4 py-10 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-[#d9e7e5] bg-white shadow-[0_18px_60px_rgba(10,74,74,0.08)]">
            <div className="bg-[radial-gradient(circle_at_top_left,#0f6a67_0%,#0A4A4A_55%,#073536_100%)] px-8 py-10 text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/14 backdrop-blur">
                <EyeOff className="h-7 w-7" />
              </div>
              <h1 className="mt-5 text-3xl font-bold font-cormorant">
                This profile is not public
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#d7eceb] font-poppins">
                The advisor has turned off public profile visibility, so this
                page is currently unavailable to visitors.
              </p>
            </div>
            <div className="px-8 py-8">
              <div className="rounded-2xl border border-[#e3efee] bg-[#f5fbfa] p-5 text-[#355654]">
                <p className="text-sm font-poppins leading-6">
                  If you are the advisor, you can enable this again from Advisor
                  Profile &gt; Section Visibility &gt; Public Profile.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-full bg-[#0A4A4A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0d5d5b]"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!loading && (pageStatus === "not-found" || pageStatus === "error")) {
    return (
      <div className="min-h-screen bg-[#F8F6F1]">
        <header className="h-[60px] bg-[#0A4A4A] w-full shadow-md">
          <button
            type="button"
            className="flex items-center px-4 sm:px-6 md:pl-10 md:py-[18px] cursor-pointer text-gray-200 hover:text-white"
            onClick={() => router.back()}
          >
            <MdOutlineChevronLeft />
            Back
          </button>
        </header>
        <div className="flex min-h-[calc(100vh-60px)] items-center justify-center px-4">
          <div className="w-full max-w-xl rounded-[28px] border border-[#e3ecea] bg-white p-8 text-center shadow-sm">
            <h1 className="text-3xl font-bold text-[#123c3b] font-cormorant">
              Profile unavailable
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5e6f6e] font-poppins">
              We couldn&apos;t load this public advisor profile right now.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F6F1]">
      {profile && advisor?.id && (
        <FloatingSaveButton
          profileId={advisor.id}
          profileName={user?.name}
          profileImage={user?.selfie_url}
          onSaveComplete={handleSaveComplete}
          onRemoveComplete={handleRemoveComplete}
        />
      )}
      {/* Header */}
      <header className="h-[60px] bg-[#0A4A4A] w-full shadow-md">
        <span
          className="flex items-center px-4 sm:px-6 md:pl-10 md:py-[18px] cursor-pointer text-gray-200 hover:text-white"
          onClick={() => router.back()}
        >
          <MdOutlineChevronLeft />
          Back
        </span>
      </header>
      {/* content */}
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

                {/* ===== This new line adds the gradient overlay effect ===== */}
                {/* <div className="absolute inset-0 bg-gradient-to-t from-[#ffff] to-transparent" /> */}
              </div>
              {/* profile circle */}
              {loading ? (
                <span className="absolute bottom-[-30px] md:bottom-[-35px] left-4 md:left-[30px] z-10">
                  <Skeleton className="h-16 w-16 sm:h-20 sm:w-20 md:h-22 md:w-22 rounded-full" />
                </span>
              ) : (
                <span className="absolute bottom-[-30px] left-4 z-10 h-25  w-25 rounded-full md:bottom-[-35px] md:left-[30px] sm:h-20 sm:w-20 md:h-22 md:w-22">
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
                        {/* fallback (initial or icon) */}
                        {user?.name?.charAt(0)}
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
            {loading ? (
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
                    <p className="text-[#111827] text-[18px] sm:text-[20px] md:text-[24px] font-bold leading-normal font-poppins">
                      {user?.name}
                    </p>

                    <p className="text-gray-700 text-xs font-normal leading-4 font-poppins">
                      {`${user?.profession} • ${user?.city}`}
                    </p>
                  </span>

                  <div className="text-teal-950 text-sm font-medium leading-4  font-poppins pr-6 flex gap-3 mt-3">
                    {topServiceItems.map((item, index) => (
                      <span
                        key={index}
                        className=" h-[28px] flex items-center px-3 py-2 bg-[#E0F4F3] rounded-full gap-2 text-[12px] font-medium border"
                      >
                        {/* {serviceIcons[item] || (
                          <FaBuilding className="text-gray-400 text-base" />
                        )} */}
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 items-center flex-wrap mt-2 md:mt-0">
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
                
                {/* intro video */}
                <div className="pr-[30px] pl-[29px]">
                  <div
                    className={`
    bg-amber-200 w-full pl-[20px] pr-[23px] py-[9px] mt-[24px] 
    bg-gradient-to-r from-[#022927] to-[#053F40] rounded-lg
    transition-all duration-300 ease-in-out
  `}
                  >
                    <span
                      className={`
      flex gap-5 h-full
      cursor-pointer
      transition-all duration-300
    `}
                      onClick={handleOpenIntroVideo}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleOpenIntroVideo()
                      }
                      role="button"
                      tabIndex={0}
                    >

                      
                      <div
                        className={`
      flex gap-5 w-full transition-all duration-300
    `}
                      >
                        <FaRegCirclePlay
                          size={40}
                          className={`
          flex justify-center text-white items-center
          transition-all duration-300
        `}
                        />
                        <span className="flex flex-col justify-between w-full">
                          <span className="flex gap-1 text-[#F8F6F1] text-[10px] text-xs sm:text-sm font-medium leading-4 font-poppins">
                            <IoIosPlay />
                            Watch Intro Video
                          </span>
                          <p className="text-[#82ADAD] text-[10px] sm:text-xs font-normal leading-4 font-poppins">
                            {introVideoUrl
                              ? `${user?.name || "Advisor"} introduces himself`
                              : "Intro video not available"}
                          </p>
                        </span>
                      </div>
                    </span>
                  </div>
                </div>
                {/* verified fields */}

                <div className="pl-[29px] pr-4 md:pr-[40px] mt-[16px]">
                  <div className="rounded-lg border border-[#E2E2E2] bg-[#F0F8F8] py-[12px] pl-[18px] pr-[34px] mt-[16px] ">
                    <span className="flex items-center gap-[11px] ">
                       <p className="text-gray-500 text-[10px] sm:text-xs md:text-xs mr-8 font-semibold leading-normal font-poppins">
                        YVITY Credibility Score
                      </p>
                      <h2 className="text-teal-950 text-2xl font-bold leading-4 font-poppins">
                        {advisorScore.total}/ <span className="font-normal">{advisorScore.max}</span>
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
                        {/* count */}
                        <span className="text-heading text-center font-poppins text-sm sm:text-base md:text-xl font-bold leading-none shrink-0">
                          {item.count}
                        </span>

                        {/* label */}
                        <span className="text-secondaryLabel text-center font-poppins text-[10px] sm:text-xs font-semibold leading-tight whitespace-normal break-words w-full">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {actions.map((item, index) => {
                      // Different conditions for each action f
                      const getLockStatus = () => {
                        switch (item.label) {
                          case "Recommendations":
                            return advisor?.subscription_plan === "free";
                          case "Testimonials":
                            return false;
                          case "Share":
                            return false;
                          case "QR Code":
                            return !canDownloadQr;
                          default:
                            return false;
                        }
                      };

                      const isLocked = getLockStatus();

                      return (
                        <div key={index} className="relative group w-full">
                          <button
                            className="w-full py-3 px-4 flex flex-row items-center justify-center text-sm font-medium text-gray-800 hover:bg-gray-100 transition gap-2 cursor-pointer rounded-md border border-gray-200 bg-[#F0F8F8]"
                            onClick={() =>
                              !isLocked &&
                              item.modal &&
                              setActiveModal(item.modal)
                            }
                          >
                            {isLocked && (
                              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                                <div className="bg-black/80 rounded-full p-1.5 flex items-center gap-1.5 transform scale-90 group-hover:scale-100 transition-transform duration-300 max-w-[90%]">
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
                                    {item.label === "QR Code"
                                      ? "Gold plan required"
                                      : `No ${item.label} yet`}
                                  </span>
                                </div>
                              </div>
                            )}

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
                              <span className="leading-tight whitespace-nowrap">
                                {item.label}
                              </span>
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {/* Full width button */}
                  <div className="relative group col-span-1 sm:col-span-2 mt-3">
                    <button
                      className="min-h-[45px] sm:min-h-[50px] 
                        col-span-1 sm:col-span-2 
                        bg-black text-white rounded-md 
                        flex items-center gap-2 justify-center 
                        text-xs sm:text-sm font-semibold 
                        hover:bg-gray-800 transition mb-[19px] xl:mb-[39px] cursor-pointer w-full"
                      onClick={() => {
                        const isPdfLocked =
                          advisor.subscription_plan === "free";
                        if (!isPdfLocked) {
                          // Your download logic
                        }
                      }}
                    >
                      {advisor.subscription_plan === "888" && (
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                          <div className="bg-black/80 rounded-full p-1.5 flex items-center gap-1.5 transform scale-90 group-hover:scale-100 transition-transform duration-300">
                            <svg
                              className="w-3.5 h-3.5 text-white"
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
                            <span className="text-white text-[10px] font-medium whitespace-nowrap">
                              Upgrade
                            </span>
                          </div>
                        </div>
                      )}

                      <span
                        className={`flex items-center gap-2 transition-all duration-300`}
                      >
                        <TbDownload />
                        Download PDF Profile
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          {/* Right potion */}
          <div className="flex flex-col gap-4 lg:justify-between w-full lg:w-[320px]">
            {/* R1 */}
            {loading ? (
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
              <>
                {advisor.show_contactdetails ? (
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
                        <IoIosCall size={20} />
                        {/* Call Now */}
                      </button>

                      <button
                        onClick={handleWhatsappAdvisor}
                        className="w-full text-[clamp(8px,1vw,12px)] px-[23px] py-[14px] font-medium rounded-lg bg-[#26D367] flex gap-2 items-center justify-center text-white cursor-pointer"
                      >
                        <FaWhatsapp size={20} />
                        {/* Whatsapp */}
                      </button>

                      <button
                        onClick={handleEmailAdvisor}
                        className="w-full text-[clamp(8px,1vw,12px)] px-[23px] py-[14px] bg-white flex gap-2 items-center justify-center rounded-lg border border-[#E8F4F4] text-primary-900 font-poppins text-xs font-semibold cursor-pointer"
                      >
                        <TbMail size={20} />
                        {/* Send Mail */}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 flex-1">
                    {/* Name */}
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-[10px] rounded-lg border border-[#E8F4F4] bg-white text-xs outline-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition"
                    />

                    {/* Message */}
                    <textarea
                      placeholder="Write your message..."
                      rows={2}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-[10px] rounded-lg border border-[#E8F4F4] bg-white text-xs outline-none resize-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition"
                    />

                    {/* Submit */}
                    <button
                      onClick={handleSendMessageToAdvisor}
                      disabled={isSendingMessage}
                      className="w-full px-[23px] py-[12px] rounded-lg bg-[#0A4A4A] text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#083838] transition"
                    >
                      {isSendingMessage ? "Sending..." : "Send Message"}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* R2 */}
            {loading ? (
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

                {/* =========================================
      MOBILE VIEW: Horizontal Divided Layout
      (Visible only on small screens)
  ========================================= */}
                <div className="flex sm:hidden flex-row justify-between items-center w-full divide-x divide-[#E2E2E2] mt-2">
                  {statsData.map((item, index) => {
                    // Dynamic icon selection based on the label text
                    let Icon = MdOutlineRemoveRedEye; // Default icon
                    if (item.label.toLowerCase().includes("member"))
                      Icon = MdOutlinePeople;
                    if (item.label.toLowerCase().includes("rating"))
                      Icon = MdOutlineStarBorder;
                    if (item.label.toLowerCase().includes("share"))
                      Icon = MdOutlineShare;

                    return (
                      <div
                        key={`mobile-${index}`}
                        className="flex flex-col items-center justify-center flex-1 px-1 cursor-pointer group"
                      >
                        {/* Value & Icon Row */}
                        <div className="flex items-center justify-center gap-1.5 mb-1.5">
                          <span className="text-[#6B7280] text-[14px] group-hover:text-[var(--headings-important-text)] transition-colors">
                            {item.icon ? item.icon : <Icon />}
                          </span>
                          <span className="text-[var(--headings-important-text)] text-[16px] font-bold font-poppins text-center leading-none">
                            {item.value}
                          </span>
                        </div>

                        {/* Label Row */}
                        <span className="text-[10px] font-normal text-[#6B7280] font-Nunito text-center leading-tight whitespace-normal break-words w-full">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* =========================================
      TABLET/DESKTOP VIEW: Original Vertical Layout
      (Hidden on mobile, visible on sm screens and up)
  ========================================= */}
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

            {/* R3 */}
            
          </div>
        </div>
        {/* second layer */}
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
                    heading.isvisible && (
                      <button
                        key={index}
                        onClick={() => setActiveTab(heading.name)}
                        className="relative font-poppins p-[10px] text-center text-[clamp(10px,1vw,14px)] cursor-pointer text-sm font-bold"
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
                    ),
                )}
          </div>

          {/* Dynamic content */}
          <div className="pt-[20px] px-4 xl:pl-[40px] xl:pr-[240px] pb-[36px] flex flex-col gap-2">
            {loading ? (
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
                          {isExpanded || !isLongText
                            ? descriptionText
                            : `${descriptionText.substring(0, maxLength)}... `}
                        </p>
                        {isLongText && (
                          <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-[#0A4A4A] text-sm font-semibold text-left w-fit hover:underline"
                          >
                            {isExpanded ? "Show Less" : "Read More \u2192"}
                          </button>
                        )}
                      </div>

                      {/* === Companies Associated Section === */}
                      {canShowServices && displayCompanyItems.length > 0 && (
                        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                          <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                            Companies Associated
                          </h3>

                          {/* Added overflow-x-auto and increased gap */}
                          <div className="flex overflow-x-auto items-center gap-3 sm:gap-4 pb-2">
                            {(companyNames.length
                              ? companyNames
                              : ["No companies added"]
                            ).map((company, index) => (
                              <span
                                key={index}
                                /* Added shrink-0, whitespace-nowrap, larger padding, and rounded-2xl */
                                className="shrink-0 whitespace-nowrap px-6 py-4 sm:px-8 sm:py-6 text-sm sm:text-base font-semibold font-poppins text-gray-800 rounded-2xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-shadow cursor-default"
                              >
                                {company}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* === Latest Achievements Section === */}
                      {canShowAchievements && publicAchievements.length > 0 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Achievements
                            </h3>
                            {publicAchievements.length > 3 && (
                              <button
                                onClick={() => setActiveTab("Achievements")}
                                className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {publicAchievements
                              .slice(0, 3)
                              .map((achievement) => (
                                <div
                                  key={achievement.id}
                                  className="min-w-[180px] sm:min-w-[220px]"
                                >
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
                      {/* === Latest Testimonials Section === */}
                      {canShowTestimonials && publicTestimonials.length > 0 && (
                        <div className="flex flex-col gap-3">
                          {/* Header & View All Button */}
                          <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                              Latest Testimonials
                            </h3>
                            {/* Only show "View All" if there are more than 2 testimonials */}
                            {publicTestimonials.length > 2 && (
                              <button
                                onClick={() => setActiveTab("Testimonials")}
                                className="text-[#E8A317] hover:text-[#C58B12] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap transition-colors"
                              >
                                View All &rarr;
                              </button>
                            )}
                          </div>

                          {/* Scrollable Container (Shows max 2) */}
                          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                            {/* slice(0, 2) ensures only the first 2 are rendered */}
                            {publicTestimonials
                              .slice(0, 2)
                              .map((testimonial, idx) => (
                                <div
                                  key={testimonial.id || idx}
                                  className="min-w-[240px] sm:min-w-[280px] max-w-[320px] flex-shrink-0 bg-white p-4 rounded-2xl border border-[#E2E2E2] flex flex-col gap-2 shadow-sm"
                                >
                                  {/* Media Type Tag */}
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

                                  {/* Rating and Name Footer */}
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
                      )}

                      {/* === Latest Services Section === */}
                      {canShowServices && publicServices.length > 0 && (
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
                            <ServiceSection
                              data={publicServices.slice(0, 2)}
                              ShowActions={false}
                            />
                          </div>
                        </div>
                      )}

                      {/* === Specialization Section === */}
                      {canShowServices &&
                        displaySpecializationItems.length > 0 && (
                          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E2E2] border-l-[4px] border-l-[#0A4A4A] flex flex-col gap-3">
                            <h3 className="text-[14px] sm:text-[16px] font-bold text-gray-900 font-poppins">
                              Specialization
                            </h3>

                            {/* 1. Removed 'flex-wrap' */}
                            {/* 2. Added 'overflow-x-auto' to enable horizontal scrolling */}
                            {/* 3. Added 'pb-2' (optional) to give the scrollbar some breathing room */}
                            <div className="flex overflow-x-auto items-center gap-2 sm:gap-3 pb-2">
                              {displaySpecializationItems.map(
                                (specialization, index) => (
                                  <span
                                    key={index}
                                    /* 1. Increased padding to px-6 py-4 (mobile) and px-8 py-6 (desktop) */
                                    /* 2. Increased border radius to rounded-2xl to match the softer look */
                                    /* 3. Bumped text size slightly to balance the larger box */
                                    className="shrink-0 whitespace-nowrap px-6 py-4 sm:px-8 sm:py-6 text-sm sm:text-base font-semibold font-poppins text-gray-800 rounded-2xl bg-white border border-[#E2E2E2] shadow-sm hover:shadow-md transition-shadow cursor-default"
                                  >
                                    {specialization}
                                  </span>
                                ),
                              )}
                            </div>
                          </div>
                        )}

                      {/* === Latest Journey Section === */}
                      {canShowProfessional &&
                        publicJourneySections.length > 0 && (
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                              <h3 className="text-[16px] font-bold text-gray-900 font-poppins">
                                Professional Journey
                              </h3>
                              {publicJourneySections.length > 1 && (
                                <button
                                  onClick={() => setActiveTab("Journey")}
                                  className="text-[#0A4A4A] text-sm font-semibold hover:underline cursor-pointer whitespace-nowrap"
                                >
                                  View All &rarr;
                                </button>
                              )}
                            </div>
                            {publicJourneySections
                              .slice(0, 1)
                              .map((section) => (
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
                      {canShowGallery && publicGallery.length > 0 && (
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

                      {/* Private services fallback */}
                      {!canShowServices && (
                        <div className="rounded-2xl border border-[#d7e7e6] bg-[#f5fbfa] px-4 py-4 text-sm text-[#55706f] font-poppins">
                          Service details are currently private on this public
                          profile.
                        </div>
                      )}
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

      {activeModal === MODALS.TESTIMONIAL && (
        <GiveTestimonialModal
          open={activeModal}
          advisorId={advisor?.advisor_id}
          plan={advisor?.subscription_plan}
          onClose={() => setActiveModal(null)}
          loading={recommendLoading}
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
                  value={profileUrl}
                  size={180}
                  level={advisorQrCodeLevel}
                  imageSettings={advisorQrCodeImageSettings}
                />
              </div>

              {/* Info */}
              <div className="text-center">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {user?.name}
                </h2>
                <p className="text-sm text-gray-500 break-all">{profileUrl}</p>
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
          <div className="bg-white rounded-[2.5rem] shadow-xl w-[calc(100vw-2rem)] sm:w-full max-w-lg overflow-hidden border border-gray-100 h-auto max-h-[90vh] flex flex-col">
            {/* Header - Reduced vertical padding slightly for better fit */}
            <div className="flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-2xl">👍</span>
                <h2 className="text-xl font-bold text-slate-900 truncate max-w-[200px] sm:max-w-none">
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
            <div className="p-5 sm:p-7 space-y-5 overflow-y-auto no-scrollbar">
              <p className="text-slate-500 text-[1.05rem] break-words">
                {`Why do you recommend ${user?.name || "this advisor"}?`}
              </p>

              {/* Grid remains responsive but compact */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <button
                  onClick={() => toggleReason("Helpful & Honest")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Helpful & Honest")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }
  `}
                >
                  <span className="text-xl">🤝</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Helpful & Honest
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Expert Knowledge")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Expert Knowledge")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }
  `}
                >
                  <span className="text-xl">🏆</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Expert Knowledge
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Quick Response")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Quick Response")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }`}
                >
                  <span className="text-xl text-orange-500">⚡</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Quick Response
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Best Policy Advice")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Best Policy Advice")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }`}
                >
                  <span className="text-xl">💯</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Best Policy Advice
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Trustworthy")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Trustworthy")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }`}
                >
                  <span className="text-xl text-blue-400">🛡️</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Trustworthy
                  </span>
                </button>

                <button
                  onClick={() => toggleReason("Great Experience")}
                  className={`flex flex-col items-center justify-center gap-2 p-3 sm:p-4 bg-slate-50 border rounded-3xl transition-all group min-h-[90px] sm:min-h-[110px]
    ${
      selectedReasons.includes("Great Experience")
        ? "border-emerald-500 bg-emerald-50"
        : "border-slate-100 hover:border-emerald-500 hover:bg-emerald-50"
    }`}
                >
                  <span className="text-xl">😊</span>
                  <span className="text-slate-600 font-bold text-[0.75rem] sm:text-[0.8rem] text-center leading-tight break-words group-hover:text-emerald-800">
                    Great Experience
                  </span>
                </button>
              </div>

              {/* Input Section */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-800 font-poppins text-base">
                  Mobile <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="10 digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50 border border-gray-100 rounded-2xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
                />
              </div>
              {step === "form" ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitLoading}
                  className="w-full bg-[#0a4d4a] hover:bg-[#073a38] text-white py-3 sm:py-4 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
                >
                  {submitLoading ? "Submitting..." : "Submit"}
                  <FiArrowRight size={18} />
                </button>
              ) : (
                <div className="space-y-4">
                  <p className="text-center text-gray-600">
                    Enter OTP sent to {mobile}
                  </p>

                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="w-full px-5 py-3 border rounded-xl text-center text-lg tracking-widest"
                  />

                  <button
                    onClick={handleVerifyOtp}
                    disabled={submitLoading}
                    className="w-full bg-green-600 text-white py-3 rounded-xl"
                  >
                    {submitLoading ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
              )}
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
                      {profileUrlLabel || "Profile link unavailable"}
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
                    <FiUpload />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Intro Video
                  </h2>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="text-gray-400 hover:text-gray-600 bg-cyan-50/50 p-1.5 rounded-full transition-colors"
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
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
};

export default PublicProfilePage;
