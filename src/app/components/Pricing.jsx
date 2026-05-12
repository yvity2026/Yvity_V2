"use client";
import { Check, X } from "lucide-react";
import React from "react";
import { FaArrowRight, FaCheck } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { openLoginModal } from "@/lib/ui/openLoginModal";

const Pricing = () => {
  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0,
      },
    },
  };

  const itemstyle = {
    hidden: { opacity: 0, x: -85 },
    show: { opacity: 1, x: 0 },
  };
  const cardsRef = useRef([]);
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = entry.target.dataset.index;

          if (entry.isIntersecting) {
            setVisible((prev) => [...new Set([...prev, index])]);
          }
        });
      },
      { threshold: 0.2 },
    );

    cardsRef.current.forEach((el) => el && observer.observe(el));

    return () => observer.disconnect();
  }, []);
  const pricingData = [
    {
      title: "Free",
      price: "0",
      period: "",
      message: "Free forever, no credit card required",
      features: [
        "Appears in Search",
        "Identity Verified Badge",
        "Up to 5 Text Reviews",
      ],
      nonFeatures: [
        "IRDAI License Verified",
        "Audio Reviews",
        "Video Reviews",
        "Recommendations",
        "Intro Video",
        "QR Code Download",
        "Founding Advisor Badge",
        "Priority Directory Listing",
      ],
      cardStyle:
        "hover:rounded-[16px] hover:border border-transparent hover:border-[#0D6060] bg-white hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)]",
      buttonText: "Start Free",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full lg:min-h-[44px] rounded-full text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 border-2 border-transparent bg-[#F8F6F1] hover:border-[#0D6060] hover:bg-[#F8F6F1] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[var(--labels-secondary-info,#6B7280)]",
    },
    {
      title: "Silver",
      price: "999",
      period: "/year",
      features: [
        "Appears in Search",
        "Identity Verified Badge",
        "IRDAI License Verified",
        "Unlimited Text Reviews",
        "Audio Reviews",
        "Recommendations",
      ],
      nonFeatures: [
        "Video Reviews",
        "Intro Video",
        "QR Code Download",
        "Founding Advisor Badge",
        "Priority Directory Listing",
      ],
      cardStyle:
        "hover:rounded-[16px] hover:border border-transparent  hover:border-[#0D6060] bg-white hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)]",
      buttonText: "Get Silver",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full xl:min-h-[44px] rounded-full text-sm  md:text-base px-4 py-2 sm:px-5 sm:py-2.5 md:px-6 md:py-3 bg-(--primary-900,#0A4A4A) text-(--ct-as-badges-accents,#F59E0B) hover:bg-(--Primary-800,#076868) hover:text-(--ct-as-badges-accents,#F59E0B) hover:shadow-[0_4px_12px_rgba(13,96,96,0.25)] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[ var(--ct-as-badges-accents,#F59E0B)]",
    },
    {
      title: "Gold",
      price: "2999",
      period: "/year",
      features: [
        "Priority Search Listing",
        "Identity Verified Badge",
        "IRDAI License Verified",
        "Unlimited Text Reviews",
        "Audio Reviews",
        "Video Reviews",
        "Recommendations",
        "Intro Video",
        "QR Code Download",
        "Founding Advisor Badge",
        "Priority Directory Listing",
        "Most Popular Badge",
      ],
      // nonFeatures?: [
      //   "No access to premium features",
      //   "Limited profile customization",
      //   "No priority support",
      // ],
      cardStyle:
        "hover:rounded-[16px] border border-[#F59E0B] bg-white hover:shadow-[0_0_4px_2px_rgba(217,119,6,0.25)]",
      buttonText: "Get Gold",
      buttonStyle:
        "flex items-center justify-center gap-2 w-full xl:min-h-[44px] rounded-full text-xs sm:text-sm md:text-base px-4 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-3 bg-gradient-to-r from-[rgba(217,119,6,0.9)] to-[rgba(255,169,70,0.9)] hover:shadow-[0_4px_12px_rgba(217,119,6,0.25)] transition-all duration-500 active:scale-[0.98] cursor-pointer text-[var(--Pearl-Whitepage-background,#F8F6F1)]",
      cover: "most popular",
      coverStyle:
        "absolute top-0  left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-(--primary-900,#0A4A4A) text-[var(--Pearl-Whitepage-background,#F8F6F1)] rounded-[16px] bg-gradient-to-r from-[#D97706] to-[#FF8900] rounded-full",
    },
  ];

  return (
    <section
      id="pricing"
      className="py-12 sm:py-16 md:py-6 flex flex-col items-center md:gap-10  lg:py-[71px] bg-(--Pearl-Whitepage-background,#F8F6F1) overflow-x-hidden"
    >
      <div className="flex flex-col w-full max-w-384 px-1 lg:px-6 xl:px-16  md:px-1  sm:px-1">
        <span className="flex flex-col justify-center md:gap-4 items-start pl-3">
          <p className="font-poppins tracking-[1.4px] text-[#F59E0B] text-sm md:text-base uppercase font-semibold">
            Pricing
          </p>
          <p className=" text-3xl  md:text-[36px] lg:text-[48px] font-bold leading-12.5 text-[#111827] font-cormorant">
            Simple, Transparent Pricing
          </p>
          <p className="text-[12px] md:text-[14px] leading-6 font-normal md:self-stretch md:leading-6.5 text-black font-poppins text-left">
            Start free and upgrade when you’re ready. No hidden charges.
          </p>
        </span>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-2 lg:gap-8 place-items-center w-full px-6 md:px-1 lg:px-6 xl:px-[50px] my-4 md:mt-[37px]"
        >
          {pricingData.map((item, index) => (
            <motion.div
              key={index}
              variants={itemstyle}
              className={`${item.cardStyle} relative h-auto min-h-96 md:min-h-[520px] w-full md:max-w-[450px] p-4 sm:p-5 md:p-6 lg:p-8 flex flex-col gap-2 items-center sm:items-start text-center sm:text-left rounded-2xl hover:transition-all hover:duration-300 hover:bg-[#FFF] hover:ease-in-out transition-all duration-300 ease-in-out`}
            >
              <p className="text-sm font-semibold tracking-[1.4px] text-(--ct-as-badges-accents,#F59E0B) uppercase font-poppins leading-none">
                {item.title}
              </p>
              <p
                className={`text-3xl font-bold font-poppins text-[#111827] ${
                  Number(item.price?.split("/")[0] || 0) === 0
                    ? "invisible"
                    : ""
                }`}
              >
                ₹{Number(item.price?.split("/")[0] || 0)}
                <span className="text-gray-400 text-base font-bold">
                  {item.period}
                </span>
              </p>
              {item.message ? (
                <p className=" text-[15px] md:text-[11px] lg:text-[13px] xl:text-[16px] font-normal leading-[26px] text-[var(--Body-content,#374151)] font-poppins">
                  {item.message}
                </p>
              ) : (
                <p className="invisible">placeholder</p>
              )}
              {/* <p className="text-[16px] font-normal leading-[26px] text-[var(--Body-content,#374151)] font-nunito">{item.message}</p> */}
              <div className="h-0.5 w-full bg-gray-300"></div>
              <div className="flex flex-col justify-between min-h-86 md:gap-8  w-full">
                <ul className="flex flex-col justify-start items-start gap-3 md:gap-2 mt-2 md:pt-6">
                  {item.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="lg:text-base md:text-sm text-md xl:font-normal md:leading-[26px] text-slate-700 font-poppins flex items-center gap-4"
                    >
                      <FaCheck className="text-[#065F46]" />
                      {feature}
                    </li>
                  ))}
                  {/* </ul>
                        <ul> */}
                  {item.nonFeatures?.map((nonFeature, idx) => (
                    <li
                      key={idx}
                      className="lg:text-base md:text-sm text-md font-normal md:leading-[26px] text-slate-700 font-poppins flex md:items-center gap-4"
                    >
                      <RxCross2 />
                      {nonFeature}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={openLoginModal}
                  className={`w-full text-sm font-semibold flex items-center justify-center gap-2 rounded-full transition-all duration-500 ease-in-out ${item.buttonStyle}`}
                >
                  {item.buttonText}
                  <FaArrowRight />
                </button>
              </div>
              {item.cover && (
                <span
                  className={`${item.coverStyle} flex items-center text-[10px] whitespace-nowrap px-3 py-1 gap-1 font-poppins font-semibold md:gap-2 mb-1`}
                >
                  <Check size={16} />
                  {item.cover}
                </span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;
