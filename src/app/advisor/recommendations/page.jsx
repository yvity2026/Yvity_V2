"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import BonusBanners from "@/components/features/advisor/recommendations/bonus-banners";
import FilterTabs from "@/components/features/advisor/recommendations/filter-tabs";
import RecommendationCard from "@/components/features/advisor/recommendations/recommendation-card";
import StatsRow from "@/components/features/advisor/recommendations/stats-row";
import { useModal } from "@/context/ModalContext";
import { ShareModal } from "@/components/features/advisor/recommendations/recommendation-modals";

const RECOMMENDATION_ICONS = {
  "Helpful & Honest": "🤝",
  "Expert Knowledge": "🏆",
  Trustworthy: "🛡️",
  "Quick Response": "⚡",
  "Best Policy Advice": "💯",
  "Great Experience": "😊",
};

function normalizeStatus(status) {
  return String(status || "").trim().toLowerCase();
}

function isCurrentMonth(value) {
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "RC";
  }

  return parts
    .slice(0, 2)
    .map((item) => item[0]?.toUpperCase() || "")
    .join("");
}

function formatRecommendationDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatStatusLabel(status) {
  const normalizedStatus = normalizeStatus(status);

  if (normalizedStatus === "approved") return "Verified";
  if (normalizedStatus === "pending") return "Pending";
  if (normalizedStatus === "rejected") return "Rejected";

  return normalizedStatus
    ? normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)
    : "Verified";
}

function formatSubtitle(row) {
  const parts = [row?.user?.profession, row?.user?.city]
    .map((item) => String(item || "").trim())
    .filter(Boolean);

  if (parts.length > 0) {
    return parts.join(" • ");
  }

  if (row?.mobile_number) {
    return `Mobile • ${row.mobile_number}`;
  }

  return "Recommendation received";
}

function mapRecommendationRow(row) {
  const name = String(row?.user?.name || "").trim() || "Anonymous Client";
  const normalizedStatus = normalizeStatus(row?.status);
  const points = Number(row?.points);
  const recommendationPoints =
    Number.isFinite(points) && points > 0 ? points : 2;

  return {
    id: row.id,
    initials: getInitials(name),
    name,
    subtitle: formatSubtitle(row),
    date: formatRecommendationDate(row?.created_at),
    rawDate: row?.created_at || "",
    status: formatStatusLabel(normalizedStatus),
    pointsAdded: `+${recommendationPoints} pts added`,
    tags: Array.isArray(row?.recommendations)
      ? row.recommendations.map((label) => ({
          icon: RECOMMENDATION_ICONS[label] || "✨",
          label,
        }))
      : [],
  };
}

export default function RecommendationsPage() {
  const { trigger, clearTrigger } = useModal();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isRecommendation, setRecommendation] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [recommendationsData, setRecommendationsData] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    scorePoints: 0,
    hasRecommendationBonus: false,
  });

  useEffect(() => {
    if (trigger === "ADD_RECOMMENDATION") {
      const timeoutId = window.setTimeout(() => {
        setRecommendation(true);
        clearTrigger();
      }, 0);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }
  }, [clearTrigger, trigger]);

  useEffect(() => {
    if (searchParams.get("openShare") !== "1") {
      return;
    }

    setRecommendation(true);
    router.replace(pathname);
  }, [pathname, router, searchParams]);

  useEffect(() => {
    let isMounted = true;

    async function fetchRecommendations() {
      try {
        const response = await fetch("/api/advisor/recommendations", {
          method: "GET",
          cache: "no-store",
        });
        const result = await response.json();

        if (!isMounted || !response.ok || !result?.success) {
          return;
        }

        setRecommendationsData(
          Array.isArray(result.data)
            ? result.data.map(mapRecommendationRow)
            : [],
        );
        setStats({
          total: result.summary?.total ?? 0,
          pending: result.summary?.pending ?? 0,
          verified: result.summary?.verified ?? 0,
          scorePoints: result.summary?.scorePoints ?? 0,
          hasRecommendationBonus: Boolean(
            result.summary?.hasRecommendationBonus,
          ),
        });
      } catch (error) {
        console.error("Failed to load recommendations:", error);
      }
    }

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredRecommendations = recommendationsData.filter((item) => {
    if (activeFilter === "verified") {
      return item.status === "Verified";
    }

    if (activeFilter === "this-month") {
      return isCurrentMonth(item.rawDate);
    }

    return true;
  });

  const thisMonthCount = recommendationsData.filter((item) =>
    isCurrentMonth(item.rawDate),
  ).length;

  return (
    <div className="bg-[#F8F6F1] min-h-screen w-full flex flex-col ">
      <ShareModal
        isOpen={isRecommendation}
        onClose={() => setRecommendation(false)}
      />

      <div className="p-4 md:p-6 lg:p-10 xl:px-15 space-y-6 mx-auto w-full pb-12">
        <StatsRow
          total={stats.total}
          pending={stats.pending}
          verified={stats.verified}
          scorePoints={stats.scorePoints}
        />
        <BonusBanners hasRecommendationBonus={stats.hasRecommendationBonus} />

        <div className="space-y-4">
          <FilterTabs
            activeFilter={activeFilter}
            allCount={stats.total}
            verifiedCount={stats.verified}
            thisMonthCount={thisMonthCount}
            onFilterChange={setActiveFilter}
          />

          <div className="space-y-4">
            {filteredRecommendations.map((rec) => (
              <RecommendationCard key={rec.id} data={rec} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
