"use client"
/* eslint-disable react/no-unescaped-entities */
import { Check } from "lucide-react";
import Image from "next/image";
import React from "react";
import { FaArrowRight, FaCheck } from "react-icons/fa";
import { motion } from "framer-motion";
import { openLoginModal } from "@/lib/ui/openLoginModal";

const Getstarted = () => {
  const GetStartedData = [
    {
      title: "For Insurance Advisors",
      imagePath: "/svgs/fluent-emoji-flat_shield.svg",
      description:
        "“Your clients are searching for someone they can trust.Be the one they find”",
      checkpoints: [
        "Build your verified profile",
        "Showcase your achievements",
        "Connect with clients who value trust",
      ],
      buttonText: "Start building your Profile",
      buttonStyle:
        "flex justify-center items-center gap-2 rounded-[30px] bg-gradient-to-r from-[rgba(217,119,6,0.9)] to-[rgba(255,169,70,0.9)] hover:shadow-[0_4px_4px_2px_rgba(217,119,6,0.25)] transition-all duration-300",
    },
    {
      title: "Looking for an Advisor?",
      imagePath: "/svgs/home/glyphs-poly_search.svg",
      description:
        "“Don't just take someone's word for it. Find advisors who've already proven their credibility”",
      checkpoints: [
        "Discover verified advisors",
        "Read authentic reviews",
        "Make informed decisions with confidence",
      ],
      buttonText: "Find a trusted Advisor",
      buttonStyle:
        "flex justify-center items-center gap-2 rounded-[30px] bg-gradient-to-r from-[rgba(217,119,6,0.9)] to-[rgba(255,169,70,0.9)] hover:shadow-[0_4px_4px_2px_rgba(217,119,6,0.25)] transition-all duration-300 ",
    },
  ];
  return (
    <section className="py-12 md:py-16 lg:py-20 w-full bg-[linear-gradient(104deg,#073232_12.09%,#0E7B7B_97.27%)] flex justify-center items-center overflow-x-hidden">
      <div className="w-full max-w-384 px-4 sm:px-1 md:px-6 lg:px-10 flex flex-col justify-center items-center md:items-start gap-[43px]">
        <span className="flex flex-col items-start gap-4">
          <p className="text-[#F59E0B] font-poppins text-sm font-semibold uppercase tracking-[1.4px]">
            Get Started
          </p>
          <p className="text-[#F8F6F1] font-cormorant text-3xl sm:text-[28px] md:text-[36px] lg:text-[48px] font-bold md:leading-12.5 text-left">
            Your Credibility Journey Starts Here
          </p>
          <p className="text-[#C0C0C0] font-poppins text-[12px] leading-6 sm:text-base md:leading-[26px] text-left">
            "Whether you're an advisor building your presence or a client looking
            for someone you can trust — YVITY is your starting point."
          </p>
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-12 w-full">
          {GetStartedData.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -60 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              viewport={{ once: true }}
              className="h-full md:max-h-[339px] w-full rounded-2xl flex flex-col space-y-3 items-start sm:items-start md:space-y-3  place-self-centerp-4 p-5 md:p-6 lg:p-8 md:rounded-[16px] border border-[#186E6E] bg-[#195A5A] hover:rounded-[16px] hover:border hover:border-[#0AE0E0] hover:bg-[#195A5A] hover:shadow-[0_0_4px_2px_rgba(13,96,96,0.25)] hover:transition-all hover:duration-500 ease-in-out"
            >
              <Image
                src={item.imagePath}
                alt={item.title}
                width={40}
                height={40}
                className=""
              />
              <p className="text-[#F8F6F1] font-poppins text-base sm:text-lg md:text-xl font-bold">
                {item.title}
              </p>
              <p className="text-[#C6C6C6] font-poppins text-sm md:text-xs italic font-normal">
                {item.description}
              </p>
              <ul className="text-[#C6C6C6] font-poppins text-[12px] md:text-xs font-normal space-y-3">
                {item.checkpoints.map((checkpoint, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <FaCheck className="text-[#F59E0B]"/>
                    {checkpoint}
                  </li>
                ))}
              </ul>
              <button
                onClick={openLoginModal}
                className={`${item.buttonStyle} text-[10px] w-full sm:w-auto p-3 sm:px-6 md:py-[14px] text-white hover:rounded-3xl hover:bg-[linear-gradient(90deg,rgba(217,119,6,0.9)_0%,rgba(255,169,70,0.9)_100%)] hover:shadow-3xl cursor-pointer mt-2`}
              >
                {item.buttonText} <FaArrowRight />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Getstarted;
