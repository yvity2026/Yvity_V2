

"use client";
import React, { useState } from "react";

export default function HowItWorks() {
  const [activeTab, setActiveTab] = useState("advisors");

   const advisorSteps = [
    {
      number: "01",
      title: "Create Free Profile",
      description:
        "Build your complete professional advisor profile in minutes.",
      icon: '/svgs/home/fluent_form-multiple-48-filled.svg',
    },
    {
      number: "02",
      title: "Verify Your Identity",
      description:
        "Add selfie, IRDAI license, and get your identity Verified badge.",
      icon: '/svgs/home/mdi_shield-tick.svg',
    },
    {
      number: "03",
      title: "Collect Testimonials",
      description:
        "Request OTP - verified reviews from clients - text, audio or video.",
      icon: 'svgs/home/humbleicons_chat.svg',
    },
    {
      number: "04",
      title: "Share and Grow",
      description:
        "Request your profile link, qr code and watch your credibility score grow.",
      icon: 'svgs/home/noto_link.svg',
    },
  ];

   const customerSteps = [
    {
      number: "01",
      title: "Search Advisors",
      description: "Find advisors by city, state, name or insurance type.",
      icon:'svgs/home/glyphs-poly_search.svg',
    },
    {
      number: "02",
      title: "Check Profile & Score",
      description:
        "Review advisor's YVITY Score, verified reviews and achievements.",
      icon: 'svgs/home/profile_score.svg',
    },
    {
      number: "03",
      title: "Verify Credentials",
      description:
        "Check IRDAI license, identity badge and client testimonials.",
      icon:'svgs/home/fluent-color_building-home-32.svg',
    },
    {
      number: "04",
      title: "Connect with Confidence",
      description:
        "Call, WhatsApp or email the advisor directly from their profile.",
      icon:'svgs/home/fluent-emoji-flat_handshake.svg',
    },
  ];

  const currentSteps = activeTab === "advisors" ? advisorSteps : customerSteps;

  return (
    <section className="w-full bg-white py-16 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-12">
          <p className="text-[#F59E0B] text-sm font-poppins font-semibold tracking-[0.1em] uppercase mb-4">
            How it works
          </p>
          <h2 className="text-4xl md:text-5xl text-[#162725] mb-4 font-bold font-cormorant">
            Built on Identity, Visibility & Trust
          </h2>
          <p className="text-[#374151] text-xl font-nunito">
            YVITY helps advisors build professional credibility and helps
            customers find trusted advisors with complete confidence.
          </p>
        </div>

        {/* 3 Value Proposition Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-[#F8F6F1] rounded-2xl p-8 text-center flex flex-col items-center">
            <div className="w-14 h-14 bg-[#0A4A4A] rounded-xl flex items-center justify-center mb-6">
              <img src="/svgs/identity.svg" alt="Identity" />
            </div>
            <h2 className="text-xl text-[#162725] mb-4 font-bold">Identity</h2>
            <p className="text-[#374151] font-nunito text-sm leading-relaxed">
              Verify who you are. Selfie verification, mobile OTP, and IRDAI
              license validation - so clients know you are real and trustworthy.
            </p>
          </div>

          <div className="bg-[#F8F6F1] rounded-2xl p-8 text-center flex flex-col items-center">
            <div className="w-14 h-14 bg-[#0A4A4A] rounded-xl flex items-center justify-center mb-6">
              <img src="/svgs/eye.svg" alt="Visibility" />
            </div>
            <h3 className="text-xl text-[#111827] mb-4 font-bold">
              Visibility
            </h3>
            <p className="text-[#374151] font-nunito text-sm leading-relaxed">
              Get discovered. A complete Shareable profile with QR code,
              directory listing, and intro video - so the right clients find you
              first.
            </p>
          </div>

          <div className="bg-[#F8F6F1] rounded-2xl p-8 text-center flex flex-col items-center">
            <div className="w-14 h-14 bg-[#0A4A4A] rounded-xl flex items-center justify-center mb-6">
              <img src="/svgs/trophy.svg" alt="Trust" />
            </div>
            <h3 className="text-xl text-[#111827] mb-4 font-bold">Trust</h3>
            <p className="text-[#374151] font-nunito text-sm leading-relaxed">
              Prove your worth. OTP-verified testimonials, client
              recommendations, MDRT achievements - all in one scored, trusted
              profile.
            </p>
          </div>
        </div>

        {/* Toggle & Timeline Component Container */}
        <div className="flex flex-col items-center">
          {/* Toggle */}
          <div className="bg-[#F8F6F1] p-3 rounded-full inline-flex mb-16 relative z-20 font-poppins">
            <button
              type="button"
              onClick={() => setActiveTab("advisors")}
              className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeTab === "advisors"
                  ? "bg-[#0A4A4A] text-[#F59E0B]"
                  : "text-gray-500"
              }`}
            >
              For Advisors
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("customers")}
              className={`px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
                activeTab === "customers"
                  ? "bg-[#0a4d46] text-[#F59E0B]"
                  : "text-gray-500"
              }`}
            >
              For Customers
            </button>
          </div>

          {/* Timeline */}
          <div className="w-full relative px-4 md:px-8">
            {/* Connecting line - only between step numbers (from center of 01 to center of 04) */}
            <div className="hidden md:block absolute top-[20px] left-[12.5%] right-[12.5%] h-[2px] bg-[#0a4d46] z-0"></div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-4 relative text-center z-10">
              {currentSteps.map((step, index) => (
                <div
                  key={`${activeTab}-${index}`}
                  className="flex flex-col items-center relative bg-white md:bg-transparent group cursor-pointer"
                >
                  {/* Step Number - no shadow gap, line passes through */}
                  <div className="font-nunito w-10 h-10 rounded-full bg-[#e8f6f3] text-[#0a4d46] flex items-center justify-center font-bold mb-5 transition-colors duration-300 group-hover:bg-[#0A4A4A] group-hover:text-[#F59E0B] relative z-20">
                    {step.number}
                  </div>

                       <img src={step.icon} alt={step.title} className="relative z-10" />


                  <h4 className="font-bold text-[#111827] mb-2 text-lg font-poppins relative z-10">
                    {step.title}
                  </h4>
                  <p className="text-[#374151] text-sm max-w-[250px] leading-relaxed font-nunito relative z-10">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}