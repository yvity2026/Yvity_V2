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

export default async function Home({ searchParams }) {
  await connection();

  const params = await searchParams;
  const shouldOpenLogin = params?.login === "true";
  let advisors = [];

  try {
    advisors = await getPublicAdvisors();
  } catch (error) {
    console.error("Failed to load homepage advisors", error);
  }

  return (
    <>
    <Navbar initialLoginOpen={shouldOpenLogin} />
    <Hero advisor={advisors[0] ?? null} />
    <HowItWorks/>
    <FindAdvisors advisors={advisors} />
    <Testimonials/>
    <Pricing/>
    <Getstarted/>
    <FAQ/>
    <Footer/>
    </>
  );
}
