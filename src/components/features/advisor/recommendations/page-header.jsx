"use client";

import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { ShareModal } from "./recommendation-modals";
import { useAuth } from "@/context/AuthUserContext";
import { resolveAdvisorProfileSlug } from "@/lib/advisor/profileSlug";

export default function PageHeader() {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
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
  const profileLink =
    normalizedBaseUrl && publicProfilePath
      ? `${normalizedBaseUrl}${publicProfilePath}`
      : publicProfilePath || "yvity.in";

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-10">
      <h1 className="text-xl font-bold text-gray-900 tracking-wide">
        Recommendations
      </h1>
      <button 
        onClick={() => setIsShareModalOpen(true)}
        className="bg-[#124B48] hover:bg-[#0a2e2c] transition-colors text-white px-5 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 w-full sm:w-auto shadow-sm cursor-pointer"
      >
        <Share2 className="w-4 h-4" />
        Share Profile
      </button>

      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        profileLink={profileLink}
      />
    </div>
  );
}
