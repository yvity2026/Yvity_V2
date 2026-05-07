"use client";

import { useEffect, useState } from "react";
import {
  X,
  Share2,
  MessageCircle,
  BadgeCheck,
  Mail,
  Link as LinkIcon,
} from "lucide-react";
import { FaFacebook, FaTwitter, FaWhatsapp } from "react-icons/fa";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthUserContext";
import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";
import { openSmsShare } from "@/lib/share/openSmsShare";
import { recordProfileShare } from "@/lib/share/recordProfileShare";

export function RecommendationModalBase({ isOpen, onClose, title, icon, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-250 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] shadow-xl">
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            {icon && <span className="flex items-center justify-center text-black">{icon}</span>}
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-[#F3F4F6] rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 cursor-pointer" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex flex-col gap-3 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}

export function ShareModal({ isOpen, onClose, profileLink: profileLinkProp = "" }) {
  const [copied, setCopied] = useState(false);
  const [serverBaseUrl, setServerBaseUrl] = useState("");
  const { user, advisor } = useAuth();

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
  const appOrigin =
    typeof window !== "undefined" ? window.location.origin : "";
  const publicBaseUrl = serverBaseUrl || appOrigin;
  const normalizedBaseUrl = publicBaseUrl
    ? publicBaseUrl.replace(/\/+$/, "")
    : "";
  const resolvedProfileLink =
    normalizedBaseUrl && publicProfilePath
      ? `${normalizedBaseUrl}${publicProfilePath}`
      : publicProfilePath;
  const profileLink = profileLinkProp || resolvedProfileLink;
  const shareTrackingPayload = {
    profileId: advisor?.id,
    advisorId: advisorProfileId,
    pageSource: "advisor-recommendations",
    shareType: "self",
  };

  const handleCopy = () => {
    if (!profileLink) return;

    navigator.clipboard.writeText(profileLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied to clipboard!");
  };

  const shareText =
    "Check out my YVITY profile and share your recommendation.";

  const shareOptions = [
    {
      id: "whatsapp",
      name: "WhatsApp",
      description: "Share via WhatsApp",
      icon: FaWhatsapp,
      className: "bg-[#EAF5ED] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "whatsapp",
        });
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${shareText} ${profileLink}`)}`,
          "_blank",
        );
      },
    },
    {
      id: "email",
      name: "Email",
      description: "Share via Email",
      icon: Mail,
      className: "bg-[#EFF2F9] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "email",
        });
        window.open(
          `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
            "Recommendation request from YVITY",
          )}&body=${encodeURIComponent(`${shareText}\n\n${profileLink}`)}`,
          "_blank",
        );
      },
    },
    {
      id: "sms",
      name: "SMS",
      description: "Share via SMS",
      icon: MessageCircle,
      className: "bg-[#EAF5ED] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "sms",
        });
        openSmsShare(`${shareText} ${profileLink}`);
      },
    },
    {
      id: "facebook",
      name: "Facebook",
      description: "Share on Facebook",
      icon: FaFacebook,
      className: "bg-[#EFF2F9] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "facebook",
        });
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileLink)}`,
          "_blank",
        );
      },
    },
    {
      id: "twitter",
      name: "Twitter (X)",
      description: "Share on Twitter",
      icon: FaTwitter,
      className: "bg-[#EAF5ED] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "twitter",
        });
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(
            profileLink,
          )}&text=${encodeURIComponent(shareText)}`,
          "_blank",
        );
      },
    },
    {
      id: "copy",
      name: "Copy Profile Link",
      description: copied ? "Copied!" : profileLink?.replace(/^https?:\/\//, ""),
      icon: LinkIcon,
      className: "bg-[#EFF2F9] hover:scale-[1.02] active:scale-[0.98]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "copy",
        });
        handleCopy();
      },
    },
  ];

  return (
    <RecommendationModalBase
      isOpen={isOpen}
      onClose={onClose}
      title="Share for recommendations"
      icon={<Share2 className="w-5 h-5" strokeWidth={2} />}
    >
      <div className="bg-[#EAF5F3] p-4 rounded-xl">
        <p className="text-[#0A4A4A] text-[clamp(12px,1.2vw,14px)] font-medium leading-relaxed">
          Share your profile link and ask satisfied clients to recommend you. More recommendations = higher YVITY Score!
        </p>
      </div>

      <div className="space-y-4">
        {shareOptions.map((option) => {
          const Icon = option.icon;

          return (
            <button
              key={option.id}
              type="button"
              onClick={option.onClick}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-transform cursor-pointer ${option.className}`}
            >
              <div className="flex-shrink-0 flex items-center justify-center text-black cursor-pointer">
                <Icon size={24} className="text-black" />
              </div>
              <div className="flex flex-col items-start text-left overflow-hidden w-full">
                <span className="font-bold text-gray-900 text-[15px]">
                  {option.name}
                </span>
                <span className="text-sm font-medium text-gray-500 truncate w-full">
                  {option.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </RecommendationModalBase>
  );
}

export function RecommendationDetailsModal({ isOpen, onClose, data }) {
  if (!data) return null;

  return (
    <RecommendationModalBase 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Recommendation Details" 
      icon="👍"
    >
      {/* User Info */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-[52px] h-[52px] rounded-full bg-[#124B48] text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
          {data.initials}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">{data.name}</h3>
          <p className="text-[clamp(12px,1vw,14px)] text-gray-500 font-medium">
            {data.subtitle}
          </p>
        </div>
      </div>

      {/* Details List */}
      <div className="border-t border-gray-100 flex flex-col gap-4 py-4 mb-2">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <span className="text-gray-500 text-[clamp(13px,1.2vw,15px)]">Date</span>
          <span className="font-bold text-gray-900 text-[clamp(13px,1.2vw,15px)]">{data.date}</span>
        </div>
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <span className="text-gray-500 text-[clamp(13px,1.2vw,15px)]">OTP verified</span>
          <div className="flex items-center gap-1.5 font-bold text-gray-900 text-[clamp(13px,1.2vw,15px)]">
            <BadgeCheck className="w-4 h-4 text-[#1E7145]" />
            Yes
          </div>
        </div>
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <span className="text-gray-500 text-[clamp(13px,1.2vw,15px)]">Score Points</span>
          <span className="font-bold text-[#065F46] text-[clamp(13px,1.2vw,15px)]">{data.pointsAdded}</span>
        </div>
      </div>

      {/* Tags */}
      <div className="mb-8">
        <h4 className="font-bold text-gray-900 text-base mb-4">Reasons for recommendation:</h4>
        <div className="flex flex-wrap gap-2">
          {data.tags.map((tag, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 bg-[#EAF5F3] text-[#0A4A4A] px-3 py-1.5 rounded-full text-[clamp(11px,1vw,13px)] font-bold"
            >
              <span>{tag.icon}</span>
              {tag.label}
            </div>
          ))}
        </div>
      </div>

      {/* Close Button */}
      <button 
        onClick={onClose}
        className="w-full py-3 bg-[#0A4A4A] text-white rounded-lg font-bold text-sm hover:bg-[#083a3a] transition-colors cursor-pointer"
      >
        Close
      </button>
    </RecommendationModalBase>
  );
}
