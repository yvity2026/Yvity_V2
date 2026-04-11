import HowItWorks from "@/app/components/home/HowItWorks";
import FindAdvisors from "@/app/components/home/FindAdvisors";
import Testimonials from "@/app/components/home/Testimonials";
import FAQ from "@/app/components/home/FAQ";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* <Navbar /> */}
      {/* <Hero /> */}
      <HowItWorks />
      <FindAdvisors />
      <Testimonials />
      <FAQ />
    </main>
  );
}
