"use client";

import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const termsSections = [
  {
    title: "Acceptance Of Terms",
    body: [
      "By using YVITY, you agree to use the platform in accordance with these Terms & Conditions and any applicable laws.",
      "If you do not agree with these terms, you should discontinue the use of the website and related services.",
    ],
  },
  {
    title: "Platform Purpose",
    body: [
      "YVITY is a credibility platform designed to help insurance advisors build trusted professional profiles and help customers discover and evaluate advisors more confidently.",
      "YVITY does not guarantee business outcomes, customer conversions, policy performance, or advisor engagement results.",
    ],
  },
  {
    title: "Account Responsibility",
    body: [
      "Users are responsible for the accuracy of the information they submit, including profile content, uploaded documents, contact details, and verification inputs.",
      "You are also responsible for maintaining the confidentiality of your login credentials and activity under your account.",
    ],
  },
  {
    title: "Public Content And Visibility",
    body: [
      "If you enable public profile sections, selected content may be displayed to visitors on YVITY. This may include profile details, achievements, testimonials, recommendations, contact pathways, and related professional information.",
      "You should only publish information that you are authorized to use and comfortable displaying publicly.",
    ],
  },
  {
    title: "User Conduct",
    body: [
      "Users must not upload false, misleading, infringing, abusive, or unlawful content. You must not misuse testimonials, impersonate others, manipulate verification systems, or interfere with the functioning of the platform.",
      "YVITY may remove content, suspend access, or restrict accounts where misuse, fraud, or policy violations are identified.",
    ],
  },
  {
    title: "Plans, Payments And Features",
    body: [
      "Some platform features are available only under specific plans. Pricing, benefits, and access levels may vary by plan and may be updated from time to time.",
      "Paid subscriptions, renewals, and payment-related flows are subject to the terms presented at the time of purchase and any applicable payment-provider requirements.",
    ],
  },
  {
    title: "Intellectual Property",
    body: [
      "The YVITY brand, platform design, feature structure, and related content are owned or licensed by YVITY or its affiliates, except for user-submitted materials.",
      "Users retain responsibility for ensuring they have rights to any text, images, videos, certificates, or testimonials they upload.",
    ],
  },
  {
    title: "Disclaimers And Liability",
    body: [
      "YVITY provides the platform on an as-available basis and does not make warranties regarding uninterrupted availability, absolute accuracy, or suitability for every purpose.",
      "To the maximum extent permitted by law, YVITY is not liable for indirect losses, business loss, profile misuse by third parties, or decisions made based on platform content.",
    ],
  },
  {
    title: "Changes To Terms",
    body: [
      "We may update these Terms & Conditions as the platform evolves. Continued use after updates are published means you accept the revised terms.",
      "Users are encouraged to review this page periodically.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#F8F6F1_0%,#F5FAF9_30%,#FFFFFF_100%)] pt-24 md:pt-28">
        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-x-0 top-0 -z-10 h-[430px] bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.2),transparent_36%),radial-gradient(circle_at_top_right,rgba(10,74,74,0.18),transparent_36%),linear-gradient(180deg,rgba(8,62,62,1)_0%,rgba(11,88,88,0.92)_55%,rgba(248,246,241,0)_100%)]" />
          <div className="mx-auto flex w-full max-w-384 flex-col gap-10 px-4 pb-16 pt-10 sm:px-6 md:px-8 lg:px-12">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="max-w-4xl rounded-[32px] border border-white/12 bg-white/8 px-6 py-8 shadow-[0_24px_72px_rgba(2,41,39,0.24)] backdrop-blur-sm md:px-10 md:py-12"
            >
              <p className="font-poppins text-sm font-semibold uppercase tracking-[0.18em] text-[#F8C15A]">
                Terms & Conditions
              </p>
              <h1 className="mt-4 font-cormorant text-[40px] font-bold leading-[1.02] text-[#F8F6F1] md:text-[58px]">
                Clear platform rules
                <span className="ml-3 italic text-[#F59E0B]">for trusted use.</span>
              </h1>
              <p className="mt-5 max-w-3xl font-poppins text-sm leading-7 text-[#D6E3E0] md:text-base">
                These Terms & Conditions describe the rules, responsibilities,
                and limitations that apply when using YVITY and its related
                profile, discovery, review, and subscription features.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-384 flex-col gap-6 px-4 pb-20 sm:px-6 md:px-8 lg:px-12">
          {termsSections.map((section, index) => (
            <motion.article
              key={section.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.04, duration: 0.6, ease: "easeOut" }}
              className="rounded-[30px] border border-[#D8E6E3] bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] md:p-8"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0A4A4A] font-poppins text-sm font-bold text-[#F59E0B]">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="flex-1">
                  <h2 className="font-cormorant text-[30px] font-bold leading-none text-[#123231] md:text-[36px]">
                    {section.title}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {section.body.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="font-poppins text-sm leading-7 text-[#4B5E5A] md:text-[15px]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
