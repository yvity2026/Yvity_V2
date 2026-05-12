"use client";

import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const policySections = [
  {
    title: "Information We Collect",
    body: [
      "We collect the details you choose to provide when you create an account, build a profile, contact an advisor, request testimonials, or interact with YVITY services.",
      "This may include your name, mobile number, email address, city, professional details, profile content, uploaded media, verification information, and communication preferences.",
    ],
  },
  {
    title: "How We Use Your Information",
    body: [
      "We use your information to create and manage accounts, display public advisor profiles, support verification flows, process payments, respond to inquiries, and improve the trust and safety of the platform.",
      "We may also use platform data to maintain service quality, prevent fraud, analyze usage trends, and communicate important updates related to your account or profile.",
    ],
  },
  {
    title: "Public Profile Visibility",
    body: [
      "YVITY is built to help advisors present credible public profiles. If you choose to make profile sections public, selected details such as your name, city, achievements, services, recommendations, or testimonials may be visible to visitors.",
      "You remain responsible for the information you publish, and you should only share content that you are comfortable displaying to potential clients and platform visitors.",
    ],
  },
  {
    title: "Testimonials, Recommendations And Media",
    body: [
      "Testimonials, reviews, recommendations, and uploaded media submitted through YVITY may be stored, processed, and displayed according to your account settings, subscription features, and moderation rules.",
      "Where applicable, we may use verification indicators such as OTP or internal checks to improve authenticity and platform trust.",
    ],
  },
  {
    title: "Sharing Of Information",
    body: [
      "We do not sell personal information. We may share information with trusted service providers, payment partners, verification tools, storage providers, or legal authorities where required to operate the platform, process transactions, or comply with applicable law.",
      "Information may also be shared when necessary to protect YVITY, its users, or the public from misuse, fraud, abuse, or security threats.",
    ],
  },
  {
    title: "Cookies And Usage Data",
    body: [
      "We may use cookies, session tools, and analytics signals to keep you signed in, understand product usage, improve performance, and provide a smoother experience across devices and sessions.",
      "By using the website, you agree that reasonable technical data may be collected for platform functionality, security, and service improvement.",
    ],
  },
  {
    title: "Data Security",
    body: [
      "We take reasonable technical and organizational steps to protect your data from unauthorized access, misuse, loss, or disclosure. However, no online system can be guaranteed to be fully secure.",
      "You should keep your login credentials confidential and notify us promptly if you believe your account or personal data has been compromised.",
    ],
  },
  {
    title: "Your Choices",
    body: [
      "You may request updates to profile information, manage public visibility settings where available, and contact us regarding account-related privacy concerns.",
      "Some information may be retained as needed for legal compliance, payment records, fraud prevention, dispute handling, or platform integrity.",
    ],
  },
  {
    title: "Policy Updates",
    body: [
      "We may update this Privacy Policy from time to time to reflect product changes, legal requirements, or service improvements. The updated version becomes effective when published on this page.",
      "We encourage users to review this page periodically to stay informed about how YVITY handles information.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#F8F6F1_0%,#F3F8F7_32%,#FFFFFF_100%)] pt-24 md:pt-28">
        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.18),transparent_38%),radial-gradient(circle_at_top_right,rgba(10,74,74,0.18),transparent_36%),linear-gradient(180deg,rgba(10,74,74,0.98)_0%,rgba(12,91,91,0.92)_54%,rgba(248,246,241,0)_100%)]" />
          <div className="mx-auto flex w-full max-w-384 flex-col gap-10 px-4 pb-14 pt-10 sm:px-6 md:px-8 lg:px-12">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="max-w-4xl rounded-[32px] border border-white/12 bg-white/8 px-6 py-8 shadow-[0_24px_70px_rgba(2,41,39,0.22)] backdrop-blur-sm md:px-10 md:py-12"
            >
              <p className="font-poppins text-sm font-semibold uppercase tracking-[0.18em] text-[#F8C15A]">
                Privacy Policy
              </p>
              <h1 className="mt-4 font-cormorant text-[40px] font-bold leading-[1.02] text-[#F8F6F1] md:text-[56px]">
                Your trust matters
                <span className="ml-3 italic text-[#F59E0B]">at every step.</span>
              </h1>
              <p className="mt-5 max-w-3xl font-poppins text-sm leading-7 text-[#D6E3E0] md:text-base">
                This Privacy Policy explains how YVITY collects, uses, stores,
                and protects information across our advisor credibility
                platform. It is written to reflect the features and flows
                available on the website today.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-2 font-poppins text-xs font-semibold uppercase tracking-[0.14em] text-[#FDE5B4]">
                  Last updated: May 12, 2026
                </span>
                <span className="rounded-full border border-white/12 bg-white/8 px-4 py-2 font-poppins text-xs font-semibold uppercase tracking-[0.14em] text-[#DDE8E6]">
                  YVITY Platform Policy
                </span>
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1, duration: 0.65, ease: "easeOut" }}
              className="grid gap-5 md:grid-cols-3"
            >
              {[
                {
                  label: "Identity",
                  text: "Profile, account, and verification details are used to support trusted platform participation.",
                },
                {
                  label: "Visibility",
                  text: "Only information tied to enabled public profile sections may be shown to platform visitors.",
                },
                {
                  label: "Trust",
                  text: "We use operational, moderation, and security processes to protect data and improve authenticity.",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[28px] border border-[#D6E4E2] bg-white px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]"
                >
                  <p className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">
                    {item.label}
                  </p>
                  <p className="mt-3 font-poppins text-sm leading-7 text-[#37514D]">
                    {item.text}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-384 flex-col gap-6 px-4 pb-20 sm:px-6 md:px-8 lg:px-12">
          {policySections.map((section, index) => (
            <motion.article
              key={section.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.04, duration: 0.6, ease: "easeOut" }}
              className="group rounded-[30px] border border-[#D8E6E3] bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] transition-all duration-300 hover:border-[#0D6060]/30 hover:shadow-[0_18px_48px_rgba(13,96,96,0.10)] md:p-8"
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

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="rounded-[30px] border border-[#D8E6E3] bg-[linear-gradient(135deg,#0A4A4A_0%,#0E6A6A_100%)] px-6 py-8 shadow-[0_22px_60px_rgba(3,50,52,0.22)] md:px-8"
          >
            <p className="font-poppins text-xs font-semibold uppercase tracking-[0.18em] text-[#F59E0B]">
              Contact
            </p>
            <h2 className="mt-3 font-cormorant text-[34px] font-bold text-[#F8F6F1] md:text-[40px]">
              Questions about privacy?
            </h2>
            <p className="mt-4 max-w-3xl font-poppins text-sm leading-7 text-[#D8E6E3] md:text-[15px]">
              If you need help related to privacy, data usage, or public profile
              visibility on YVITY, you can reach out through the platform&apos;s
              official support and contact channels listed on the website.
            </p>
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
