"use client";

import Image from "next/image";
import {
  ShieldCheck,
  Trophy,
  UserRoundCheck,
  BarChart3,
  Users,
  Sparkles,
  Globe,
  ChevronRight,
  BadgeCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
const features = [
  {
    icon: ShieldCheck,
    title: "Verified\nProfessional Identity",
  },
  {
    icon: Trophy,
    title: "Achievement\nRecognition",
  },
  {
    icon: UserRoundCheck,
    title: "Transparent\nAdvisor Presence",
  },
  {
    icon: BarChart3,
    title: "Professional\nVisibility",
  },
  {
    icon: Users,
    title: "Trusted Advisor\nEcosystem",
  },
];

export default function YvityPremiumHero() {
  const router = useRouter();
  const dashboardUrl = process.env.NODE_ENV === "production" ? "https://yvity.com" : "http://localhost:3000";
  return (
    <section className="bg-[#f3f3f3] p-2 sm:p-4 md:p-6">
      <div className="relative overflow-hidden rounded-[22px] border border-[#b99143]/40 bg-[#021b35] shadow-[0_15px_45px_rgba(0,0,0,0.45)]">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Left Curves */}
          <div className="absolute -left-[280px] top-[-180px] h-[700px] w-[700px] rounded-full border border-[#d4af37]/10" />
          <div className="absolute -left-[220px] top-[-120px] h-[620px] w-[620px] rounded-full border border-[#d4af37]/10" />
          <div className="absolute -left-[160px] top-[-60px] h-[540px] w-[540px] rounded-full border border-[#d4af37]/10" />

          {/* Right Curves */}
          <div className="absolute -right-[280px] top-[-180px] h-[700px] w-[700px] rounded-full border border-[#d4af37]/10" />
          <div className="absolute -right-[220px] top-[-120px] h-[620px] w-[620px] rounded-full border border-[#d4af37]/10" />
          <div className="absolute -right-[160px] top-[-60px] h-[540px] w-[540px] rounded-full border border-[#d4af37]/10" />

          {/* Glow */}
          <div className="absolute left-0 top-0 h-full w-[40%] bg-[#0c5d8f]/10 blur-[120px]" />
          <div className="absolute right-0 top-0 h-full w-[40%] bg-[#0c5d8f]/10 blur-[120px]" />
        </div>

        {/* Main Content */}
        <div className="relative z-10 flex flex-col">
          {/* Hero Section */}
          <div className="px-4 py-3 sm:px-3 sm:py-5 lg:px-6">
            <div className="mx-auto max-w-7xl text-center">
              {/* Logo */}
              <div className="mb-4 flex justify-center">
                <Image
                  src="/Landing/Navbarlogo.png"
                  alt="Yvity"
                  width={280}
                  height={280}
                  priority
                  className="h-auto w-[140px] sm:w-[180px] md:w-[220px] lg:w-[280px]"
                />
              </div>

              {/* Divider */}
              <div className="mb-4 flex items-center justify-center gap-3">
                <div className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4af37] sm:w-16" />

                <Sparkles
                  size={16}
                  className="text-[#d4af37]"
                />

                <div className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4af37] sm:w-16" />
              </div>

              {/* Tagline */}
              {/* <h2 className="mb-3 text-lg font-medium tracking-wide text-[#d4af37] sm:text-2xl md:text-3xl">
                Credibility that Connects
              </h2> */}

              {/* Main Heading */}
              <h1 className="mx-auto max-w-5xl text-[14px] font-medium leading-snug text-white sm:text-3xl md:text-2xl lg:text-3xl">
                <span className="text-[#d4af37]">
                  India’s First Credibility
                </span>{" "}
                Platform for Insurance Advisors
              </h1>

              {/* Center Glow Divider */}
              <div className="relative mx-auto my-6 h-[2px] w-28 overflow-hidden rounded-full bg-gradient-to-r from-transparent via-[#d4af37] to-transparent sm:my-8 sm:w-36">
                <div className="absolute left-1/2 top-1/2 h-5 w-16 -translate-x-1/2 -translate-y-1/2 bg-[#f4cf74]/40 blur-xl" />
              </div>

              {/* Features */}
              <div className="mt-5">
                {/* Mobile */}
                <div className="flex flex-col gap-8 lg:hidden">
                  <div className="grid grid-cols-3 gap-4">
                    {features.slice(0, 3).map((item, idx) => (
                      <FeatureCard
                        key={idx}
                        Icon={item.icon}
                        title={item.title}
                      />
                    ))}
                  </div>

                  <div className="flex justify-center gap-8">
                    {features.slice(3, 5).map((item, idx) => (
                      <FeatureCard
                        key={idx}
                        Icon={item.icon}
                        title={item.title}
                      />
                    ))}
                  </div>
                </div>

                {/* Desktop */}
                <div className="hidden lg:grid lg:grid-cols-5">
                  {features.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative flex flex-col items-center px-4"
                    >
                      {idx !== 0 && (
                        <div className="absolute left-0 top-1/2 h-28 w-px -translate-y-1/2 bg-gradient-to-b from-transparent via-[#d4af37]/30 to-transparent" />
                      )}

                      <FeatureCard
                        Icon={item.icon}
                        title={item.title}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="mt-5 sm:mt-6">
                <button className="group relative overflow-hidden rounded-2xl border border-[#b99143] bg-[#082746]/70 px-8 py-3 text-xs font-semibold tracking-[0.25em] text-[#e1bb63] transition-all duration-500 hover:scale-[1.03] hover:border-[#f3d082] hover:bg-[#0c3157] sm:px-14 sm:py-4 sm:text-sm md:text-base" onClick={() => router.push(dashboardUrl)}>
                  {/* Shine */}
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

                  {/* Glow */}
                  <div className="absolute left-1/2 top-1/2 h-16 w-32 -translate-x-1/2 -translate-y-1/2 bg-[#f4cf74]/20 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <span className="relative z-10 flex items-center gap-2 cursor-pointer">
                    EXPLORE YVITY

                    <ChevronRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-[#b99143]/30 bg-[#021428]/50 px-4 py-6 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-1">
              {/* Left */}
              {/* <div className="flex items-start gap-3 lg:border-r lg:border-[#b99143]/20 lg:pr-6"> */}
                {/* <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b99143]/40 bg-[#082746]/60 text-[#d4af37] sm:h-12 sm:w-12"> */}
                  {/* <BadgeCheck size={18} /> */}
                {/* </div> */}

                {/* <p className="text-[11px] leading-relaxed text-white/75 sm:text-sm">
                  YVITY empowers customers to discover trusted advisors through
                  verified profiles, achievements and professional identity.
                </p> */}
              {/* </div> */}

              {/* Center */}
              <div className="flex flex-col items-center justify-center text-center">
                <Sparkles
                  size={16}
                  className="mb-2 text-[#d4af37]"
                />

                <p className="text-[12px] font-medium text-[#d4af37] sm:text-sm">
                  “YVITY empowers customers to discover trusted advisors through verified professional identities, while building trust, empowering advisors, and creating lifelong impact.”
                </p>

                {/* <p className="mt-1 text-[11px] text-white/80 sm:text-sm">
                  Creating Lifelong Impact.
                </p> */}
              </div>

              {/* Right */}
              {/* <div className="flex items-start gap-3 lg:border-l lg:border-[#b99143]/20 lg:pl-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b99143]/40 bg-[#082746]/60 text-[#d4af37] sm:h-12 sm:w-12">
                  <Globe size={18} />
                </div>

                <p className="text-[11px] leading-relaxed text-white/75 sm:text-sm">
                  India’s First Credibility Platform for Insurance Advisors
                </p>
              </div> */}
            </div>

            {/* Bottom */}
            <div className="mt-6 flex flex-col items-center justify-center">
              <Sparkles
                size={14}
                className="mb-2 text-[#d4af37]"
              />

              <p className="text-center text-[10px] tracking-wide text-white/50 sm:text-xs">
                © YVITY by Medhaara Innovations. All Rights Reserved.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}

/* Feature Card */
function FeatureCard({ Icon, title }) {
  return (
    <div className="group flex flex-col items-center">
      {/* Icon */}
      <div className="relative mb-3">
        {/* Glow */}
        <div className="absolute inset-0 rounded-full bg-[#d4af37]/20 opacity-0 blur-2xl transition-all duration-500 group-hover:opacity-100" />

        <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#b99143]/60 bg-[#072744]/50 transition-all duration-500 group-hover:scale-110 group-hover:border-[#f4cf74] sm:h-16 sm:w-16">
          <Icon
            size={26}
            className="text-[#d4af37]"
            strokeWidth={1.8}
          />
        </div>

        {/* Bottom Glow */}
        <div className="absolute bottom-[-6px] left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full bg-[#f0c86d] shadow-[0_0_10px_#f0c86d]" />
      </div>

      {/* Text */}
      <p className="whitespace-pre-line text-center text-[11px] leading-relaxed text-white/90 sm:text-sm md:text-base">
        {title}
      </p>

      {/* Divider */}
      <div className="mt-3 h-[2px] w-7 rounded-full bg-[#d4af37]" />
    </div>
  );
}