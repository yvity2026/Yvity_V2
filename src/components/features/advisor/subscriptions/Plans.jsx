"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FaCheck } from "react-icons/fa";
import { HiMiniShieldCheck } from "react-icons/hi2";
import { RxCross2 } from "react-icons/rx";
import { pricingData } from "./pricingData";
import {
  DISPLAY_PLAN_PRICES,
  evaluatePlanChange,
  getPlanChangeMessage,
  getSubscriptionSnapshot,
} from "@/lib/plan/subscriptionRules";

function formatDisplayPrice(planId, fallbackPrice) {
  const normalized = String(planId || "").toLowerCase();
  const displayPrice = DISPLAY_PLAN_PRICES[normalized];
  return Number.isFinite(displayPrice)
    ? displayPrice.toLocaleString("en-IN")
    : fallbackPrice;
}

async function pollForPlanSync(expectedPlan, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const response = await fetch("/api/advisor/auth/me", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      continue;
    }

    const result = await response.json();
    const profile = result?.data || null;
    const snapshot = getSubscriptionSnapshot(profile);

    if (snapshot.effectivePlan === expectedPlan) {
      return true;
    }
  }

  return false;
}

const Plans = ({ advisor, currentPlan, onInfo }) => {
  const [loadingPlan, setLoadingPlan] = useState(null);
  const snapshot = useMemo(() => getSubscriptionSnapshot(advisor), [advisor]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleFreeActivation = async () => {
    try {
      setLoadingPlan("Free");

      const response = await fetch("/api/plan/activate-free", {
        method: "POST",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to activate free plan");
      }

      toast.success("Free plan activated successfully");
      window.location.reload();
    } catch (error) {
      toast.error(error?.message || "Failed to activate free plan");
    } finally {
      setLoadingPlan(null);
    }
  };

  const handlePaidPlan = async (plan) => {
    try {
      setLoadingPlan(plan.title);

      const response = await fetch("/api/payment/update-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toPlan: plan.title.toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.orderId) {
        throw new Error(data?.error || "Failed to start payment");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "YVITY",
        description: `${plan.title} Plan Subscription`,
        order_id: data.orderId,
        notes: {
          source: "advisor_subscriptions",
          toPlan: plan.title.toLowerCase(),
        },
        theme: {
          color: "#0A4A4A",
        },
        modal: {
          ondismiss: function () {
            setLoadingPlan(null);
          },
        },
        handler: async function () {
          toast.success("Payment received. Waiting for webhook confirmation...");

          const synced = await pollForPlanSync(plan.title.toLowerCase());

          if (synced) {
            toast.success(`${plan.title} plan activated successfully`);
            window.location.reload();
            return;
          }

          toast(
            "Payment captured. If your plan does not refresh in a moment, reload the page.",
          );
          setLoadingPlan(null);
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Payment failed");
      setLoadingPlan(null);
    }
  };

  const handlePlanAction = async (plan) => {
    const targetPlan = plan.title.toLowerCase();
    const evaluation = evaluatePlanChange(advisor, targetPlan);

    if (!evaluation.allowed) {
      onInfo?.(evaluation.reason, getPlanChangeMessage(evaluation.reason));
      return;
    }

    if (targetPlan === "free") {
      await handleFreeActivation();
      return;
    }

    await handlePaidPlan(plan);
  };

  return (
    <div className="h-auto w-full bg-white px-3 xl:px-[40px] py-[27px] rounded-2xl">
      <p className="text-[var(--headings-important-text)] text-base sm:text-lg md:text-[16px] font-bold leading-normal font-[Poppins] mb-4">
        Plan Comparison
      </p>
      <div className="xl:px-[40px] grid grid-cols-1 lg:grid-cols-3 gap-4 w-full md:justify-items-center">
        {pricingData.map((item, index) => {
          const planId = item.title.toLowerCase();
          const isCurrentPlan = planId === currentPlan;
          const evaluation = evaluatePlanChange(advisor, planId);
          const isActionable = evaluation.allowed;
          const isLoading = loadingPlan === item.title;
          const buttonLabel = isCurrentPlan
            ? "Current Plan"
            : planId === "free"
              ? "Choose Free"
              : item.title;
          const helperText =
            snapshot.effectivePlan === "silver" && planId === "gold" && isActionable
              ? `Charged as an upgrade for Rs. ${(DISPLAY_PLAN_PRICES.gold - DISPLAY_PLAN_PRICES.silver).toLocaleString("en-IN")} difference`
              : null;

          return (
            <div
              key={index}
              className={`${item.cardStyle} relative w-full flex flex-col gap-4 mx-auto p-4 md:py-[36px] md:px-[16px] rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_0_4px_0_rgba(0,0,0,0.25)]`}
            >
              <span className="flex justify-start">{item.medal}</span>
              <p className="text-xl md:text-2xl font-semibold tracking-[1.4px] text-(--ct-as-badges-accents,#F59E0B) uppercase font-poppins leading-none">
                {item.title}
              </p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold font-poppins text-[#111827]">
                Rs. {formatDisplayPrice(planId, item.price)}
                <span className="text-gray-400 text-base font-bold">{item.period}</span>
              </p>
              <div className="flex flex-col gap-4">
                <ul className="flex flex-col justify-start items-start gap-2 md:gap-2 mt-2 md:pt-6 text-[var(--Body-content)] text-xs sm:text-sm md:text-[12px] font-normal leading-normal font-[Poppins]">
                  {item.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-1">
                      <FaCheck className="text-green-400" />
                      {feature}
                    </li>
                  ))}

                  {item.nonFeatures?.map((nonFeature, idx) => (
                    <li key={idx} className="flex items-center gap-1">
                      <RxCross2 />
                      {nonFeature}
                    </li>
                  ))}
                </ul>

                {helperText && (
                  <p className="text-xs text-[#0A4A4A] font-medium">{helperText}</p>
                )}

                <button
                  disabled={isLoading}
                  className={`w-full mt-4 md:mt-0 flex items-center justify-center gap-2 rounded-full transition-all duration-500 ease-in-out text-[clamp(12px,1.5vw,16px)] ${item.buttonStyle} ${!isCurrentPlan && !isActionable ? "opacity-60" : ""}`}
                  onClick={() => handlePlanAction(item)}
                >
                  {isLoading ? "Processing..." : buttonLabel}
                </button>
              </div>
              {isCurrentPlan && (
                <span
                  className={`${item.coverStyle || "absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#0A4A4A] text-white text-xs px-3 py-1 rounded-full"} flex items-center gap-1 font-poppins font-semibold md:gap-2 md:w-36`}
                >
                  <HiMiniShieldCheck size={16} />
                  Your Plan
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Plans;
