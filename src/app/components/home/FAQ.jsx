"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
      "Yes. The Forever Free plan includes search visibility, the identity verified badge, and up to 5 text reviews. Silver (₹999/yr) adds IRDAI verification, audio reviews, and recommendations. Gold (₹2,999/yr) adds video reviews, intro video, QR download, priority listing, and premium badges.",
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
    <section
      id="faq"
      className="w-full bg-white px-1 sm:px-16 py-16 p-3 md:py-14 font-sans relative overflow-hidden text-center min-h-[600px] flex flex-col items-center"
    >
      <div className="max-w-384 w-full mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="mb-8">
          <p className="text-[#F59E0B] text-center font-poppins text-[12px] sm:text-[13px] md:text-[14px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px] font-semibold leading-none tracking-[1.4px] uppercase mb-4">
            FAQ
          </p>

          <h2 className=" text-[#111827] text-center font-['Cormorant_Garamond'] text-[28px] sm:text-[36px] md:text-[42px] lg:text-[48px] xl:text-[52px] 2xl:text-[56px] font-bold leading-[35px] sm:leading-[42px] md:leading-[48px] lg:leading-[50px] xl:leading-[55px] 2xl:leading-[60px] mb-4">
            Frequently Asked Questions
          </h2>

          <p className=" text-[#374151] text-center font-nunito text-[14px] sm:text-[15px] md:text-[16px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px] font-normal leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px]">
            Everything you need to know about YVITY.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center"
        >
          <div className="bg-[#F8F6F1] p-2 sm:p-3 rounded-full inline-flex w-full sm:w-auto mb-3 relative z-20 font-poppins gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => handleTabSwitch("advisors")}
              className="relative flex-1 sm:flex-none px-4 md:px-8 sm:px-10 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold cursor-pointer text-center"
            >
              {activeTab === "advisors" && (
                <motion.div
                  layoutId="faq-pill"
                  className="absolute inset-0 bg-[#0A4A4A] rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <span
                className={`relative z-10 transition-colors duration-300 whitespace-nowrap ${
                  activeTab === "advisors" ? "text-[#F59E0B]" : "text-gray-500"
                }`}
              >
                For Advisors
              </span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => handleTabSwitch("customers")}
              className="relative flex-1 sm:flex-none px-8 sm:px-10 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold cursor-pointer text-center"
            >
              {activeTab === "customers" && (
                <motion.div
                  layoutId="faq-pill"
                  className="absolute inset-0 bg-[#0A4A4A] rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <span
                className={`relative z-10 transition-colors duration-300 whitespace-nowrap ${
                  activeTab === "customers" ? "text-[#F59E0B]" : "text-gray-500"
                }`}
              >
                For Customers
              </span>
            </motion.button>
          </div>
        </motion.div>

        <div className="relative w-full">
          <div
            className="absolute pointer-events-none z-0 left-1/2 -translate-x-1/2 top-0 w-[90%] max-w-[700px] h-[350px] md:h-[400px]"
            style={{
              backgroundImage: "url('/images/home/faq-bg-image.png')",
              backgroundPosition: "center top",
              backgroundSize: "contain",
              backgroundRepeat: "no-repeat",
            }}
          ></div>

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
                  <span className=" text-[#111827] font-nunito text-[14px] sm:text-[15px] md:text-[16px] lg:text-[16px] xl:text-[17px] 2xl:text-[18px] font-semibold leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px]">
                    {faq.question}
                  </span>
                  <span
                    className={`ml-4 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full transition-colors duration-300 ${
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

                <AnimatePresence initial={false}>
                  {openIndex === index && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="pb-2 pr-10 text-[#374151] font-nunito text-[10px] sm:text-[11px] md:text-[12px] lg:text-[12px] xl:text-[13px] 2xl:text-[14px] font-normal leading-[22px] sm:leading-[24px] md:leading-[26px] lg:leading-[26px] xl:leading-[28px] 2xl:leading-[30px]">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
