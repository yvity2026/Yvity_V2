import Header from "@/components/features/user/landing/Header";
import AdvisorSearchFilter from "@/components/features/user/landing/HeroSection";
import LandingPopup from "@/components/features/user/landing/LandingPopup";
import SavedProfiles from "@/components/features/user/landing/SavedProfiles";
import { getPublicAdvisors } from "@/lib/advisors";
import { connection } from "next/server";
import React from "react";

export const metadata = {
  title: "YVITY Dashboard",
  description: "Overview of your dashboard",
};

const page = async () => {
  await connection();

  let advisors = [];

  try {
    advisors = await getPublicAdvisors();
  } catch (error) {
    console.error("Dashboard advisor fetch failed:", error);
  }

  return (
    <>
      <Header />
      <LandingPopup />
      <AdvisorSearchFilter advisors={advisors} />
      <SavedProfiles />
    </>
  );
};

export default page;
