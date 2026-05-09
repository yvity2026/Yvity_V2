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
import { IoCallOutline, IoClose, IoQrCode } from "react-icons/io5";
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
import ContactModal from "@/components/features/user/landing/modals/ContactfromModal";
import Footer from "@/components/public-view/Footer";
import YvityLanding from "@/components/public-view/Footer";
import YvityHero from "@/components/public-view/Footer";
import YvityPremiumHero from "@/components/public-view/Footer";
import OTPVerificationModal from "@/components/features/user/landing/modals/public-profile/OTPVerificationModal";
import PublicProfileScreen from "@/components/public-profile/PublicProfileScreen";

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
  const [otpData, setOtpData] = useState(null);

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
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [loggedinUser, setLoggedInUser] = useState(null);
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpModalOpen, setOtpModalOpen] = useState(false);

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

  //fetch the current loggin user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/auth/me"); // your API to get current user
        if (!res.ok) throw new Error("Not logged in");
        const data = await res.json();
        setLoggedInUser(data.user);
        setMobileNumber(data.user.mobile_number || "");
      } catch (err) {
        setLoggedInUser(null); // user not logged in
        console.log("User not logged in:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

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

  const handleDownloadProfilePdf = async () => {
    if (!advisorId) {
      toast.error("Advisor profile is not available");
      return;
    }

    if (isDownloadingPdf) {
      return;
    }

    setIsDownloadingPdf(true);

    try {
      const response = await fetch(
        `/api/public/advisor/${encodeURIComponent(advisorId)}/pdf`,
      );

      if (!response.ok) {
        let message = "Failed to download PDF profile";

        try {
          const result = await response.json();
          message = result?.error || message;
        } catch {
          // Ignore response parsing issues and fall back to a generic error.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers.get("content-disposition");
      const matchedFileName =
        contentDisposition?.match(/filename="?([^"]+)"?$/i)?.[1] ||
        `${advisorId}-profile.pdf`;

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
  const [mobile, setMobile] = useState("");
  const [testimonial, setTestimonial] = useState("");
  const [rating, setRating] = useState(0);
  const [recommendLoading, setRecommendLoading] = useState(false);
  const [contact, setContact] = useState(false);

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
      <PublicProfileScreen
        profile={profile}
        advisorId={advisorId}
        loading={loading}
        publicServices={publicServices}
        publicTestimonials={publicTestimonials}
        publicAchievements={publicAchievements}
        publicGallery={publicGallery}
        publicJourney={publicJourney}
        publicDataLoading={publicDataLoading}
        showTopBar
        onContactClick={() => setContact(true)}
        onOpenIntroVideo={handleOpenIntroVideo}
        onCallAdvisor={handleCallAdvisor}
        onDownloadProfilePdf={handleDownloadProfilePdf}
        isDownloadingPdf={isDownloadingPdf}
        modalNames={MODALS}
        setActiveModal={setActiveModal}
        canDownloadQr={canDownloadQr}
      />

      {activeModal === MODALS.TESTIMONIAL && (
        <GiveTestimonialModal
          userId={loggedinUser?.id}
          advisorId={advisor?.advisor_id}
          plan={advisor?.subscription_plan}
          onClose={() => {
            setActiveModal(null);
          }}
          onOtpRequired={(data) => {
            console.log("OTP DATA:", data);

            setOtpData(data);
            setActiveModal(null);
            setOtpModalOpen(true);
          }}
        />
      )}
      <OTPVerificationModal
        open={otpModalOpen}
        otpData={otpData}
        onClose={() => setOtpModalOpen(false)}
      />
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
      {/* {true && <OTPVerificationModal open={true} />} */}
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

      {contact && (
        <ContactModal onClose={() => setContact(false)} data={profile} advisorId={advisorId} />
      )}
    </div>
  );
};

export default PublicProfilePage;



