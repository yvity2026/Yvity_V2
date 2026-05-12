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

const values = [
  {
    title: "Identity First",
    text: "We help advisors prove who they are through profile-building, verification, and trust-focused presentation.",
  },
  {
    title: "Visibility With Meaning",
    text: "YVITY is designed so credibility is not hidden. Stronger profiles become easier for the right customers to discover.",
  },
  {
    title: "Trust That Scales",
    text: "From testimonials and recommendations to score visibility, every feature is shaped to build confidence before first contact.",
  },
];

const storyPoints = [
  "YVITY was built to solve a simple but important gap: customers often struggle to identify credible insurance advisors online, while genuine advisors find it hard to clearly showcase their experience, proof, and trustworthiness in one place.",
  "The platform brings together identity verification, public advisor profiles, testimonials, recommendations, achievements, and visibility tools into a single experience designed around professional credibility.",
  "Our goal is to help trusted advisors stand out with confidence, and help customers make informed decisions with more clarity and less uncertainty.",
];

export default function AboutPage() {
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
                About YVITY
              </p>
              <h1 className="mt-4 font-cormorant text-[40px] font-bold leading-[1.02] text-[#F8F6F1] md:text-[58px]">
                Built so credibility
                <span className="ml-3 italic text-[#F59E0B]">speaks clearly.</span>
              </h1>
              <p className="mt-5 max-w-3xl font-poppins text-sm leading-7 text-[#D6E3E0] md:text-base">
                YVITY is a credibility platform created for insurance advisors
                and the customers who want to find them with confidence. We
                combine identity, visibility, and trust into one focused digital
                experience.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1, duration: 0.65, ease: "easeOut" }}
              className="grid gap-5 md:grid-cols-3"
            >
              {values.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[28px] border border-[#D7E5E2] bg-white px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]"
                >
                  <p className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">
                    {item.title}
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
          {storyPoints.map((text, index) => (
            <motion.article
              key={index}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.05, duration: 0.6, ease: "easeOut" }}
              className="rounded-[30px] border border-[#D8E6E3] bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] md:p-8"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0A4A4A] font-poppins text-sm font-bold text-[#F59E0B]">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <p className="flex-1 font-poppins text-sm leading-7 text-[#4B5E5A] md:text-[15px]">
                  {text}
                </p>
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
              Mission
            </p>
            <h2 className="mt-3 font-cormorant text-[34px] font-bold text-[#F8F6F1] md:text-[40px]">
              Helping trust travel faster than doubt.
            </h2>
            <p className="mt-4 max-w-3xl font-poppins text-sm leading-7 text-[#D8E6E3] md:text-[15px]">
              We want every serious advisor to have a stronger professional
              presence, and every customer to have a clearer path to choosing
              someone they can trust.
            </p>
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
