import { connection } from "next/server";
import { getPublicAdvisors } from "@/lib/advisors";
import HowItWorks from "@/app/components/home/HowItWorks";
import FindAdvisors from "@/app/components/home/FindAdvisors";
import Testimonials from "@/app/components/home/Testimonials";
import FAQ from "@/app/components/home/FAQ";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Pricing from "./components/Pricing";
import Getstarted from "./components/Getstarted";
import { getLandingAdvisors } from "@/lib/landing/advisors";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/Getuser";

export default async function Home({ searchParams }) {
  await connection();

  const sessionUser = await getUser();

  if (sessionUser?.id) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const shouldOpenLogin = params?.login === "true";
  let heroes = [];
  let landings = [];

  try {
    const advisorsData = await getLandingAdvisors();
    console.log("advisorsdata", advisorsData);
    heroes = advisorsData.heroes || [];

    // Ensure minimum 3 items for carousel testing
    if (heroes.length === 1) {
      heroes = [heroes[0], heroes[0], heroes[0]];
    } else if (heroes.length === 2) {
      heroes = [...heroes, heroes[0]];
    }

    // Limit maximum to 3
    heroes = heroes.slice(0, 3);
    landings = advisorsData.landings || [];
  } catch (error) {
    console.error("Failed to load homepage advisors", error);
  }

  return (
    <>
      <Navbar initialLoginOpen={shouldOpenLogin} />
      <Hero advisor={heroes ?? null} />
      <HowItWorks />
      <FindAdvisors advisors={landings ?? null} />
      <Testimonials />
      <Pricing />
      <Getstarted />
      <FAQ />
      <Footer />
    </>
  );
}
