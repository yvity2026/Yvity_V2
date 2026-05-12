"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FaCrown, FaMedal, FaRegUser } from "react-icons/fa";
import { MdClose } from "react-icons/md";
import { InfinityIcon } from "lucide-react";
import Plans from "@/components/features/advisor/subscriptions/Plans";
import Pricing_History from "@/components/features/advisor/subscriptions/Pricing_History";
import { useAuth } from "@/context/AuthUserContext";
import {
  formatPlanLabel,
  getPlanChangeMessage,
  getSubscriptionSnapshot,
} from "@/lib/plan/subscriptionRules";

function getDaysRemaining(expiresAt) {
  if (!expiresAt) return 0;
  const diff = new Date(expiresAt) - new Date();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getExpiryMessage(snapshot) {
  if (snapshot.effectivePlan === "free") {
    return "Free plan active";
  }

  if (!snapshot.expiresAt) {
    return "No expiry available";
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(snapshot.expiresAt);
  const daysRemaining = getDaysRemaining(snapshot.expiresAt);

  return `Expires on ${formattedDate} | ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining`;
}

function getWindowMessage(snapshot) {
  if (snapshot.effectivePlan === "gold") {
    return "Gold is your highest plan. No plan changes are available.";
  }

  if (snapshot.isWithinBlockedWindow) {
    return "Plan change window closed for this billing year.";
  }

  if (snapshot.isWithinFirstSixMonths && snapshot.effectivePlan === "silver") {
    return "You can upgrade from Silver to Gold during the first 6 months.";
  }

  if (snapshot.effectivePlan === "free") {
    return "Choose Silver or Gold to activate a paid plan.";
  }

  return "Plan changes are available.";
}

const PLAN_BADGES = {
  gold: {
    icon: <FaCrown />,
    className: "text-xs text-[#F59E0B] rounded-2xl bg-[rgba(245,158,11,0.2)]",
  },
  silver: {
    icon: <FaMedal />,
    className: "text-xs text-slate-400 rounded-2xl bg-[rgba(148,163,184,0.2)]",
  },
  free: {
    icon: <FaRegUser />,
    className: "text-xs text-slate-500 rounded-2xl bg-[rgba(100,116,139,0.15)]",
  },
};

const Page = () => {
  const { advisor } = useAuth();
  const [isPricingTab, setIsPricingTab] = useState(true);
  const [planNotice, setPlanNotice] = useState(null);

  const snapshot = useMemo(() => getSubscriptionSnapshot(advisor), [advisor]);
  const currentPlan = snapshot.effectivePlan;
  const currentPlanLabel = formatPlanLabel(currentPlan);
  const daysRemaining =
    currentPlan === "free" ? 0 : getDaysRemaining(snapshot.expiresAt);
  const badgeConfig = PLAN_BADGES[currentPlan] || PLAN_BADGES.free;

  return (
    <div className="p-4 md:p-6 lg:p-10 xl:px-15 pt-[24px] pb-[81px] flex flex-col gap-[26px]">
      <div className="w-full h-auto bg-white px-4 md:pl-[40px] md:pr-[44px] py-6 md:py-[33px] flex flex-col md:grid md:grid-cols-2 gap-6 md:gap-0 rounded-2xl bg-gradient-to-r from-[#094C4B] to-[#0A6A69] shadow-[0_0_2px_0_rgba(0,0,0,0.2)]">
        <div className="flex flex-col gap-4">
          <span>
            <h3 className="text-xl sm:text-2xl md:text-[32px] font-bold text-[#F8F6F1] uppercase">
              {currentPlanLabel}
            </h3>

            <p className="md:hidden text-sm text-[#F8F6F1]">
              {currentPlan === "free"
                ? "No expiry on free plan"
                : `${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining`}
            </p>

            <p className="text-[clamp(10px,1vw,14px)] text-[#F8F6F1]">
              {getExpiryMessage(snapshot)}
            </p>
            <p className="text-[clamp(10px,1vw,14px)] text-[#D7ECEB] mt-1">
              {getWindowMessage(snapshot)}
            </p>
          </span>

          <span
            className={`flex items-center gap-2 py-[6px] px-4 w-fit ${badgeConfig.className}`}
          >
            {badgeConfig.icon}
            current plan
          </span>
        </div>

        <div className="hidden md:flex justify-end">
          <span>
            <h3 className="text-[36px] font-bold text-right text-[#F8F6F1] flex justify-end">
              {currentPlan === "free" ? <InfinityIcon /> : daysRemaining}
            </h3>
            <p className="text-[14px] text-right text-[#F8F6F1]">
              {currentPlan === "free" ? "Free Plan" : "Days Remaining"}
            </p>
          </span>
        </div>
      </div>

      <div
        onClick={() => setIsPricingTab((value) => !value)}
        className="w-48 h-12 bg-gray-200 rounded-full p-1 flex items-center cursor-pointer relative"
      >
        <motion.div
          className="absolute top-1 bottom-1 w-1/2 bg-[#0A6A69] rounded-full"
          animate={{ x: isPricingTab ? 0 : "100%" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />

        <div className="w-1/2 text-center z-10 text-sm font-medium">
          <span className={isPricingTab ? "text-white" : "text-[#0A6A69]"}>
            Pricing
          </span>
        </div>

        <div className="w-1/2 text-center z-10 text-sm font-medium">
          <span className={!isPricingTab ? "text-white" : "text-[#0A6A69]"}>
            History
          </span>
        </div>
      </div>

      {isPricingTab ? (
        <Plans
          advisor={advisor}
          currentPlan={currentPlan}
          onInfo={(reason, fallbackMessage) =>
            setPlanNotice({
              title: "Plan Update",
              message: fallbackMessage || getPlanChangeMessage(reason),
            })
          }
        />
      ) : (
        <Pricing_History />
      )}

      {planNotice && (
        <div className="fixed inset-0 z-200 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="w-[92vw] sm:w-[85vw] md:w-[420px] bg-[#f3f4f6] rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {planNotice.title}
              </h2>

              <button
                onClick={() => setPlanNotice(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition"
              >
                <MdClose className="text-gray-600" size={18} />
              </button>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm text-gray-600 leading-relaxed">
                {planNotice.message}
              </p>

              <button
                onClick={() => setPlanNotice(null)}
                className="mt-5 w-full bg-[#0f4f4f] hover:bg-[#0c3f3f] text-white py-3 rounded-xl font-semibold transition active:scale-[0.98]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;
