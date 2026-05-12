"use client";

import { motion } from "framer-motion";
import { Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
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

const contactCards = [
  {
    icon: Mail,
    title: "Email Us",
    value: "support@yvity.in",
    hint: "Best for product, profile, and privacy related queries.",
  },
  {
    icon: Phone,
    title: "Call Support",
    value: "+91 00000 00000",
    hint: "Use this for urgent account or platform assistance.",
  },
  {
    icon: MapPin,
    title: "Business Presence",
    value: "Medhaara Innovations Pvt Ltd",
    hint: "YVITY is a brand built under Medhaara Innovations.",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    subject: "",
    message: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    toast.success("Your message has been noted. Our team can contact you soon.");
    setFormData({
      name: "",
      email: "",
      mobile: "",
      subject: "",
      message: "",
    });
  };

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
                Contact YVITY
              </p>
              <h1 className="mt-4 font-cormorant text-[40px] font-bold leading-[1.02] text-[#F8F6F1] md:text-[58px]">
                Let&apos;s talk about
                <span className="ml-3 italic text-[#F59E0B]">trust, profiles, and growth.</span>
              </h1>
              <p className="mt-5 max-w-3xl font-poppins text-sm leading-7 text-[#D6E3E0] md:text-base">
                Reach out for support, product questions, advisor onboarding,
                public profile concerns, or general platform help. We&apos;d love
                to hear from you.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1, duration: 0.65, ease: "easeOut" }}
              className="grid gap-5 md:grid-cols-3"
            >
              {contactCards.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-[28px] border border-[#D7E5E2] bg-white px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A4A4A] text-[#F59E0B]">
                      <Icon size={22} />
                    </div>
                    <p className="mt-4 font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">
                      {item.title}
                    </p>
                    <p className="mt-2 font-poppins text-base font-semibold text-[#123231]">
                      {item.value}
                    </p>
                    <p className="mt-2 font-poppins text-sm leading-7 text-[#37514D]">
                      {item.hint}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-384 gap-6 px-4 pb-20 sm:px-6 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="rounded-[30px] border border-[#D8E6E3] bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] md:p-8"
          >
            <p className="font-poppins text-xs font-semibold uppercase tracking-[0.16em] text-[#F59E0B]">
              Contact Form
            </p>
            <h2 className="mt-3 font-cormorant text-[34px] font-bold text-[#123231] md:text-[40px]">
              Send us a message
            </h2>
            <p className="mt-3 font-poppins text-sm leading-7 text-[#4B5E5A]">
              Share your question and we&apos;ll make it easier for the right team
              to respond.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="rounded-2xl border border-[#D5E1DF] bg-[#F8FBFA] px-4 py-3 font-poppins text-sm text-[#123231] outline-none transition focus:border-[#0D6060] focus:bg-white"
                  required
                />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email address"
                  className="rounded-2xl border border-[#D5E1DF] bg-[#F8FBFA] px-4 py-3 font-poppins text-sm text-[#123231] outline-none transition focus:border-[#0D6060] focus:bg-white"
                  required
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="Mobile number"
                  className="rounded-2xl border border-[#D5E1DF] bg-[#F8FBFA] px-4 py-3 font-poppins text-sm text-[#123231] outline-none transition focus:border-[#0D6060] focus:bg-white"
                />
                <input
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Subject"
                  className="rounded-2xl border border-[#D5E1DF] bg-[#F8FBFA] px-4 py-3 font-poppins text-sm text-[#123231] outline-none transition focus:border-[#0D6060] focus:bg-white"
                  required
                />
              </div>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us how we can help..."
                rows={6}
                className="rounded-[24px] border border-[#D5E1DF] bg-[#F8FBFA] px-4 py-3 font-poppins text-sm text-[#123231] outline-none transition focus:border-[#0D6060] focus:bg-white"
                required
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#0A4A4A_0%,#0D6060_100%)] px-6 py-3 font-poppins text-sm font-semibold text-[#F8F6F1] shadow-[0_12px_30px_rgba(10,74,74,0.2)] transition hover:shadow-[0_18px_40px_rgba(10,74,74,0.28)] sm:w-fit"
              >
                <MessageSquareText size={18} />
                Send Message
              </button>
            </form>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: 0.08, duration: 0.6, ease: "easeOut" }}
            className="rounded-[30px] border border-[#D8E6E3] bg-[linear-gradient(135deg,#0A4A4A_0%,#0E6A6A_100%)] px-6 py-8 shadow-[0_22px_60px_rgba(3,50,52,0.22)] md:px-8"
          >
            <p className="font-poppins text-xs font-semibold uppercase tracking-[0.18em] text-[#F59E0B]">
              Why Contact Us
            </p>
            <h2 className="mt-3 font-cormorant text-[34px] font-bold text-[#F8F6F1] md:text-[40px]">
              Support for every stage of the YVITY journey.
            </h2>
            <div className="mt-6 space-y-4">
              {[
                "Advisor profile help and onboarding guidance",
                "Public profile visibility and trust feature questions",
                "Subscription, payment, and plan-related support",
                "General platform, feedback, or partnership inquiries",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/6 px-4 py-4 font-poppins text-sm leading-7 text-[#D8E6E3]"
                >
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </section>
      </main>
      <Footer />
    </>
  );
}
