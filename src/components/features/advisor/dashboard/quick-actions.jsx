"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Film, MessageSquare, Share2, X, Mail, MessageCircle, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import { FaEye, FaWhatsapp, FaFacebook, FaTwitter, FaLinkedin } from "react-icons/fa";
import { IoQrCode } from "react-icons/io5";
import AddIntroVideoButton from "@/components/features/advisor/dashboard/add-intro-video-button";
import { useAuth } from "@/context/AuthUserContext";
import {
  advisorQrCodeImageSettings,
  advisorQrCodeLevel,
} from "@/lib/advisor/qrBranding";
import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";
import { openSmsShare } from "@/lib/share/openSmsShare";
import { recordProfileShare } from "@/lib/share/recordProfileShare";

const actionCardClassName =
  "bg-white py-6 px-4 rounded-2xl hover:border-[#124B48] hover:shadow-md transition-all flex flex-col items-center justify-center gap-3 group cursor-pointer border border-[#E2E1DC] shadow-none";

function ActionContent({ action }) {
  const Icon = action.icon;

  return (
    <>
      <Icon
        className="text-gray-700 group-hover:text-[#124B48] transition-colors"
        strokeWidth={1.5}
      />
      <span className="text-[clamp(8px,1vw,12px)] font-bold text-[#374151]">
        {action.label}
      </span>
    </>
  );
}

export default function QuickActions() {
  const { user, advisor, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrRef = useRef(null);
  const [appOrigin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "",
  );
  const [serverBaseUrl, setServerBaseUrl] = useState("");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const hasIntroVideo = Boolean(advisor?.intro_url);
  const subscriptionPlan = advisor?.subscription_plan?.toLowerCase() || "";
  const hasIntroVideoAccess = subscriptionPlan === "gold";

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
    if (searchParams.get("openShare") !== "1") {
      return;
    }

    setIsShareModalOpen(true);
    router.replace(pathname);
  }, [pathname, router, searchParams]);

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
  const qrDownloadFileName = `${advisorProfileSlug || "advisor"}-qr.png`;
  const canShareProfile = Boolean(publicProfileUrl || publicProfilePath);
  const canDownloadQr =
    hasIntroVideoAccess && Boolean(publicProfileUrl || publicProfilePath);
  const profileLink = publicProfileUrl || publicProfilePath;
  const shareText = "Check out my profile on Yvity!";
  const shareTrackingPayload = {
    profileId: advisor?.id,
    advisorId: advisorProfileId,
    pageSource: "advisor-dashboard",
    shareType: "self",
  };

  const handleCopyLink = async () => {
    if (profileLink) {
      try {
        await navigator.clipboard.writeText(profileLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy", err);
      }
    }
  };

  const shareOptions = [
    {
      id: "whatsapp",
      name: "Whatsapp",
      description: "Helpful & Honest",
      icon: FaWhatsapp,
      bgColor: "bg-[#EAF5ED]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "whatsapp",
        });
        window.open(
          `https://wa.me/?text=${encodeURIComponent(
            shareText + " " + profileLink
          )}`,
          "_blank"
        );
      },
    },
    {
      id: "email",
      name: "Email",
      description: "Share via Email",
      icon: Mail,
      bgColor: "bg-[#EFF2F9]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "email",
        });
        window.open(
          `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
            shareText,
          )}&body=${encodeURIComponent(profileLink)}`,
          "_blank",
        );
      },
    },
    {
      id: "sms",
      name: "SMS",
      description: "Share via SMS",
      icon: MessageCircle,
      bgColor: "bg-[#EAF5ED]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "sms",
        });
        openSmsShare(shareText + " " + profileLink);
      },
    },
    {
      id: "facebook",
      name: "Facebook",
      description: "Share on Facebook",
      icon: FaFacebook,
      bgColor: "bg-[#EFF2F9]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "facebook",
        });
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            profileLink
          )}`,
          "_blank"
        );
      },
    },
    {
      id: "twitter",
      name: "Twitter (X)",
      description: "Share on Twitter",
      icon: FaTwitter,
      bgColor: "bg-[#EAF5ED]",
      onClick: () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "twitter",
        });
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(
            profileLink
          )}&text=${encodeURIComponent(shareText)}`,
          "_blank"
        );
      },
    },
    // {
    //   id: "linkedin",
    //   name: "LinkedIn",
    //   description: "Share on LinkedIn",
    //   icon: FaLinkedin,
    //   bgColor: "bg-[#EFF2F9]",
    //   onClick: () =>
    //     window.open(
    //       `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    //         profileLink
    //       )}`,
    //       "_blank"
    //     ),
    // },
    {
      id: "copy",
      name: "Copy Profile Link",
      description: copied ? "Copied!" : profileLink?.replace(/^https?:\/\//, ''),
      icon: LinkIcon,
      bgColor: "bg-[#EAF5ED]",
      onClick: async () => {
        recordProfileShare({
          ...shareTrackingPayload,
          shareChannel: "copy",
        });
        await handleCopyLink();
      },
    },
  ];

  const handleShareClick = () => {
    setIsShareModalOpen(true);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = qrDownloadFileName;
    link.click();
  };

  const actions = [
    { label: "View Profile", icon: FaEye, href: "/advisor/profile" },
    { label: "Share Profile", icon: Share2, action: "share-profile" },
    { label: "Testimonials", icon: MessageSquare, href: "/advisor/testimonials" },
    {
      label:
        loading && !advisor
          ? "Intro Video"
          : hasIntroVideo
            ? "Reupload Intro Video"
            : "Add Intro Video",
      icon: Film,
      action: "intro-video",
    },
    { label: "Download QR", icon: IoQrCode, action: "download-qr" },
  ];

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-[#111827] text-[clamp(12px,1.5vw,16px)]">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {actions.map((action) => {
          if (action.href) {
            return (
              <Link
                key={action.label}
                href={action.href}
                className={actionCardClassName}
              >
                <ActionContent action={action} />
              </Link>
            );
          }

          if (action.action === "intro-video") {
            return (
              <AddIntroVideoButton
                key={action.label}
                className={actionCardClassName}
                disabled={!hasIntroVideoAccess}
                plan={hasIntroVideoAccess}
                uploadingLabel="Uploading..."
              >
                <ActionContent action={action} />
              </AddIntroVideoButton>
            );
          }

          if (action.action === "download-qr") {
            return (
              <div key={action.label} className="relative group h-full w-full">
                <button
                  type="button"
                  className={`${actionCardClassName} h-full w-full ${
                    !canDownloadQr
                      ? "group-hover:opacity-50 group-hover:blur-sm group-hover:pointer-events-none"
                      : ""
                  }`}
                  onClick={downloadQR}
                  disabled={!canDownloadQr}
                >
                  <ActionContent action={action} />
                </button>
                {!canDownloadQr ? (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-black/0 backdrop-blur-sm opacity-0 group-hover:opacity-100 group-hover:bg-black/40 group-hover:backdrop-blur-sm transition-all duration-300 rounded-2xl">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5 8a5 5 0 0110 0v2h1a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4a2 2 0 012-2h1V8zm2 2h6V8a3 3 0 10-6 0v2z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-white text-xs font-medium tracking-wide">
                      Upgrade plan
                    </span>
                  </div>
                ) : null}
              </div>
            );
          }

          if (action.action === "share-profile") {
            return (
              <button
                key={action.label}
                type="button"
                className={actionCardClassName}
                onClick={handleShareClick}
                disabled={!canShareProfile}
              >
                <ActionContent action={action} />
              </button>
            );
          }

          return (
            <button
              key={action.label}
              type="button"
              className={actionCardClassName}
              disabled
            >
              <div className="opacity-50">
                <ActionContent action={action} />
              </div>
            </button>
          );
        })}
      </div>
      <div ref={qrRef} className="hidden" aria-hidden="true">
        {canDownloadQr ? (
          <QRCodeCanvas
            value={publicProfileUrl || publicProfilePath}
            size={180}
            level={advisorQrCodeLevel}
            imageSettings={advisorQrCodeImageSettings}
          />
        ) : null}
      </div>

      {/* Share Profile Modal */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] shadow-xl">
            {/* Header */}
            <div className="p-5 flex items-center justify-between border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Share2 className="w-5 h-5 text-black" strokeWidth={2} />
                <h2 className="text-lg font-bold text-gray-900">Share Profile</h2>
              </div>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="p-2 bg-[#F3F4F6] rounded-full hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 cursor-pointer" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto flex flex-col gap-3 custom-scrollbar">
              {shareOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    onClick={option.onClick}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl transition-transform hover:scale-[1.02] active:scale-[0.98] ${option.bgColor} cursor-pointer`}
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
          </div>
        </div>
      )}
    </div>
  );
}
