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
import ContactModal from "@/components/features/user/landing/modals/ContactfromModal";
import PublicProfileScreen from "@/components/public-profile/PublicProfileScreen";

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
    profile_shares: 0,
    profile_views: 0,
    clients: 0,
    member_since_year: "",
  });
  const [publicServices, setPublicServices] = useState([]);
  const [publicTestimonials, setPublicTestimonials] = useState([]);
  const [publicAchievements, setPublicAchievements] = useState([]);
  const [publicGallery, setPublicGallery] = useState([]);
  const [publicJourney, setPublicJourney] = useState([]);
  const [publicDataLoading, setPublicDataLoading] = useState({
    services: false,
    testimonials: false,
    achievements: false,
    gallery: false,
    journey: false,
  });
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [contact, setContact] = useState(false);
  const hasGoldAccess = hasGoldPlan(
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
  const profile = user
    ? {
        ...user,
        user,
        advisor_profiles: advisor,
        advisor_score: advisorScore,
        profile_summary: profileSummary,
      }
    : null;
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
          profile_shares: result.data?.profile_shares ?? 0,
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
        setPublicDataLoading({
          services: Boolean(advisor?.ispublic_services),
          testimonials: Boolean(advisor?.ispublic_testimonials),
          achievements: Boolean(advisor?.ispublic_achievements),
          gallery: Boolean(advisor?.ispublic_gallery),
          journey: Boolean(advisor?.ispublic_professional),
        });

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
      } finally {
        if (isMounted) {
          setPublicDataLoading({
            services: false,
            testimonials: false,
            achievements: false,
            gallery: false,
            journey: false,
          });
        }
      }
    }

    fetchPublicSections();

    return () => {
      isMounted = false;
    };
  }, [
    advisorProfileId,
    advisor?.ispublic_achievements,
    advisor?.ispublic_gallery,
    advisor?.ispublic_professional,
    advisor?.ispublic_services,
    advisor?.ispublic_testimonials,
    user?.id,
  ]);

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

  const handleDownloadProfilePdf = async () => {
    if (!advisorProfileId) {
      toast.error("Advisor profile is not available");
      return;
    }

    if (isDownloadingPdf) {
      return;
    }

    setIsDownloadingPdf(true);

    try {
      const response = await fetch(
        `/api/public/advisor/${encodeURIComponent(advisorProfileId)}/pdf`,
      );

      if (!response.ok) {
        let message = "Failed to download PDF profile";

        try {
          const result = await response.json();
          message = result?.error || message;
        } catch {
          // Ignore parsing errors and use the generic message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers.get("content-disposition");
      const matchedFileName =
        contentDisposition?.match(/filename=\"?([^\"]+)\"?$/i)?.[1] ||
        `${advisorProfileId}-profile.pdf`;

      link.href = downloadUrl;
      link.download = matchedFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      toast.error(error.message || "Failed to download PDF profile");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const incrementProfileShares = () => {
    setProfileSummary((currentSummary) => ({
      ...currentSummary,
      profile_shares: (currentSummary?.profile_shares ?? 0) + 1,
    }));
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
    incrementProfileShares();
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
    incrementProfileShares();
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
    incrementProfileShares();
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
    incrementProfileShares();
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
    incrementProfileShares();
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
      <PublicProfileScreen
        profile={profile}
        advisorId={advisorProfileId}
        loading={authLoading}
        publicServices={publicServices}
        publicTestimonials={publicTestimonials}
        publicAchievements={publicAchievements}
        publicGallery={publicGallery}
        publicJourney={publicJourney}
        publicDataLoading={publicDataLoading}
        onContactClick={() => setContact(true)}
        onOpenIntroVideo={handleOpenIntroVideo}
        onCallAdvisor={handleCallAdvisor}
        onDownloadProfilePdf={handleDownloadProfilePdf}
        isDownloadingPdf={isDownloadingPdf}
        modalNames={MODALS}
        setActiveModal={setActiveModal}
        canDownloadQr={canDownloadQr}
        disableFeedbackActions
      />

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
      {contact && (
        <ContactModal
          onClose={() => setContact(false)}
          data={profile}
          advisorId={advisorProfileId}
        />
      )}
    </div>
  );
};

export default PublicViewPage;



