// 'use client';
// import React, { useState } from 'react';

// const faqs = [
//   "How is YVITY Score calculated?",
//   "What documents do i need to complete my profile?",
//   "How do OTP verified testimonials work?",
//   "How is YVITY Score calculated?",
//   "What documents do i need to complete my profile?",
//   "How do OTP verified testimonials work?",
// ];

// const FAQ = () => {
//   const [openIndex, setOpenIndex] = useState(null);

//   const toggleFaq = (index) => {
//     setOpenIndex(openIndex === index ? null : index);
//   };

//   return (
//     <section className="w-full bg-white py-16 md:py-24 font-sans relative overflow-hidden text-center min-h-[600px] flex flex-col items-center">

//       <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

//         {/* Header */}
//         <div className="mb-8">
//           <p className="text-[#e28c33] text-sm font-bold tracking-[0.2em] uppercase mb-4">
//             FAQ
//           </p>
//           <h2 className="text-4xl md:text-5xl font-serif text-[#162725] mb-4">
//             Frequently Asked Questions
//           </h2>
//           <p className="text-gray-600 text-lg">
//             Everything you need to know about YVITY.
//           </p>
//         </div>

//         {/* Toggle */}
//         <div className="inline-flex mb-12 ">
//           <button className="bg-[#0a4d46] text-[#e28c33] hover:opacity-90 px-8 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer">
//             <span className="text-white">For</span> Advisors
//           </button>
//           <button className="text-gray-500 hover:bg-gray-50 px-8 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer">
//             For Customers
//           </button>
//         </div>

//         {/* Accordion Container (Relative for localized background positioning) */}
//         <div className="relative w-full mt-4">

//           {/* Background Image Layer - Aligned exactly to the reference blue box */}
//           <div
//             className="absolute pointer-events-none z-0 left-1/2 -translate-x-1/2 top-0 w-[90%] max-w-[700px] h-[350px] md:h-[400px]"
//             style={{
//               backgroundImage: "url('/images/home/faq-bg-image.png')",
//               backgroundPosition: "center top",
//               backgroundSize: "contain",
//               backgroundRepeat: "no-repeat"
//             }}
//           ></div>

//           {/* Accordion List */}
//           <div className="text-left w-full relative z-10">
//             {faqs.map((faq, index) => (
//               <div key={index} className="border-b border-gray-200">
//                 <button
//                   onClick={() => toggleFaq(index)}
//                   className="w-full flex items-center justify-between py-5 text-left transition-colors hover:text-[#0a4d46] group cursor-pointer"
//                 >
//                   <span className="text-[16px] font-medium text-[#162725] group-hover:text-[#0a4d46]">{faq}</span>
//                   <span className="ml-4 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full border border-[#0a4d46] text-[#0a4d46] bg-white">
//                      {openIndex === index ? (
//                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
//                        </svg>
//                      ) : (
//                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//                        </svg>
//                      )}
//                   </span>
//                 </button>
//                 {openIndex === index && (
//                   <div className="pb-5 pr-10 text-gray-600 text-sm animate-fadeIn">
//                     This is the placeholder answer for "{faq}". YVITY helps build trust and streamline processes.
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>

//       </div>
//     </section>
//   );
// };

// export default FAQ;
"use client";
import React, { useState } from "react";

const advisorFaqs = [
  {
    question: "What is YVITY?",
    answer:
      "India's first credibility platform for insurance advisors. Build a verified, scored, and shareable profile that proves your Identity, Visibility, and Trust to every client.",
  },
  {
    question: "Who can join YVITY?",
    answer:
      "Any full-time, IRDAI-licensed insurance advisor in India — LIC, HDFC Life, SBI Life, ICICI Pru, Max Life, Tata AIA, Star Health, and all registered companies.",
  },
  {
    question: "Is YVITY free?",
    answer:
      "Yes. The Forever Free plan lets you create a basic profile. Paid plans (Silver ₹999/yr, Gold ₹2,999/yr) unlock advanced features like video reviews, QR code, and priority listing.",
  },
  {
    question: "What is the YVITY Score?",
    answer:
      "A score out of 100 built on Identity (30 pts) + Visibility (30 pts) + Trust (40 pts). The higher your score, the more credible your profile appears to clients.",
  },
  {
    question: "What documents do I need?",
    answer:
      "Mobile number (OTP), email address, IRDAI License number, and a selfie for liveness check. Optionally: intro video, achievement certificates (MDRT/COT/TOT).",
  },
  {
    question: "How do OTP verified reviews work?",
    answer:
      "You send a review link to your client. They verify via mobile OTP before submitting. This proves every review is from a real client — shown with '✓ OTP Verified' badge.",
  },
  {
    question: "What is the Founding Advisor Badge?",
    answer:
      "A permanent badge for advisors who join during YVITY's early launch phase. It stays on your profile forever, showing you were among the first credible advisors on the platform.",
  },
  {
    question: "How do I share my profile?",
    answer:
      "Via unique YVITY link, WhatsApp, email, or QR code (Gold plan). Add it to your WhatsApp status, business card, or email signature.",
  },
  {
    question: "What is MDRT and how does it help?",
    answer:
      "MDRT (Million Dollar Round Table) is a global top-1% recognition. Uploading your certificate adds up to 2 points to your YVITY Score and shows a prestigious badge on your profile.",
  },
  {
    question: "Is my personal data safe?",
    answer:
      "Yes. IRDAI and identity data is used only for verification and never shared without your consent. YVITY follows data protection standards.",
  },
];

const customerFaqs = [
  {
    question: "What is YVITY for me as a customer?",
    answer:
      "YVITY helps you find verified, licensed insurance advisors near you — with real client reviews, YVITY Score, and IRDAI-verified identity. No more relying on strangers or cold calls.",
  },
  {
    question: "Is YVITY free for customers?",
    answer:
      "Completely free. Search advisors, view profiles, read reviews, and contact them directly — no registration, no fees, no middleman.",
  },
  {
    question: "What does 'Verified' mean?",
    answer:
      "The advisor has passed YVITY's identity checks — selfie liveness, IRDAI license validation, and mobile OTP. They are a real, licensed professional.",
  },
  {
    question: "Are the reviews genuine?",
    answer:
      "Yes. All 'OTP Verified' reviews are from real clients who verified their phone number before submitting. No anonymous or fake reviews are allowed.",
  },
  {
    question: "How do I find a trusted advisor near me?",
    answer:
      "Go to yvity.in → Find Advisors → Search by city or service → Filter by Verified, Top Rated, or MDRT → View profiles and contact directly.",
  },
  {
    question: "What is the YVITY Score?",
    answer:
      "A number out of 100 showing the advisor's credibility — based on their verified identity, profile completeness, real client reviews, recommendations, and achievements like MDRT. Higher = more credible.",
  },
];

const FAQ = () => {
  const [activeTab, setActiveTab] = useState("advisors");
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setOpenIndex(null);
  };

  const currentFaqs = activeTab === "advisors" ? advisorFaqs : customerFaqs;

  return (
    <section className="w-full bg-white py-16 md:py-14 font-sans relative overflow-hidden text-center min-h-[600px] flex flex-col items-center">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="mb-8">
          <p
            className="text-[#F59E0B]
  text-center
  font-poppins
  text-[12px] sm:text-[13px] md:text-[14px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px]
  font-semibold
  leading-none
  tracking-[1.4px] uppercase mb-4"
          >
            FAQ
          </p>

          <h2
            className=" text-[#111827]
  text-center
  font-['Cormorant_Garamond']
  text-[28px] sm:text-[36px] md:text-[42px] lg:text-[48px] xl:text-[52px] 2xl:text-[56px]
  font-bold
  leading-[35px] sm:leading-[42px] md:leading-[48px] lg:leading-[50px] xl:leading-[55px] 2xl:leading-[60px] mb-4"
          >
            Frequently Asked Questions
          </h2>

          <p
            className=" text-[#374151]
  text-center
  font-nunito
  text-[14px] sm:text-[15px] md:text-[16px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px]
  font-normal
  leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px]"
          >
            Everything you need to know about YVITY.
          </p>
        </div>

        {/* Toggle */}
        <div className="inline-flex gap-6">
          <button
            onClick={() => handleTabSwitch("advisors")}
            className={`px-14 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "advisors"
                ? "bg-[#0a4d46] text-[#e28c33]"
                : "text-gray-500 border border-gray-300"
            }`}
          >
            Advisors
          </button>
          <button
            onClick={() => handleTabSwitch("customers")}
            className={`px-8 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "customers"
                ? "bg-[#0a4d46] text-[#e28c33]"
                : "text-gray-500 border border-gray-300"
            }`}
          >
            Customers
          </button>
        </div>

        {/* Accordion Container (Relative for localized background positioning) */}
        <div className="relative w-full mt-4">
          {/* Background Image Layer - Aligned exactly to the reference blue box */}
          <div
            className="absolute pointer-events-none z-0 left-1/2 -translate-x-1/2 top-0 w-[90%] max-w-[700px] h-[350px] md:h-[400px]"
            style={{
              backgroundImage: "url('/images/home/faq-bg-image.png')",
              backgroundPosition: "center top",
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
            }}
          ></div>

          {/* Accordion List */}
          <div className="text-left w-full relative z-10">
            {currentFaqs.map((faq, index) => (
              <div
                key={`${activeTab}-${index}`}
                className="border-b border-gray-200"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between py-5 text-left transition-colors hover:text-[#0a4d46] group cursor-pointer"
                >
                  <span
                    className=" text-[#111827]
  font-nunito
  text-[14px] sm:text-[15px] md:text-[16px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px]
  font-semibold
  leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px]"
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`ml-4 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full ${
                      openIndex === index
                        ? "bg-[#0a4d46] border-[#0a4d46]"
                        : "border border-[#0a4d46] bg-white"
                    }`}
                  >
                    {openIndex === index ? (
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="#e28c33"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="#0a4d46"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    )}
                  </span>
                </button>
                {openIndex === index && (
                  <div
                    className="pb-5 pr-10   text-[#374151]
  font-nunito
  text-[10px] sm:text-[11px] md:text-[12px] lg:text-[12px] xl:text-[13px] 2xl:text-[14px]
  font-normal
  leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px] animate-fadeIn"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
