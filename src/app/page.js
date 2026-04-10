import HowItWorks from "@/app/components/home/HowItWorks";
import DiscoverAdvisors from "@/app/components/home/DiscoverAdvisors";
import Testimonials from "@/app/components/home/Testimonials";
import FAQ from "@/app/components/home/FAQ";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Pricing from "./components/Pricing";
import Getstarted from "./components/Getstarted";

export default function Home() {
  return (
    <>
    <Navbar/>
    <Hero/>
    <HowItWorks/>
    <DiscoverAdvisors/>
    <Testimonials/>
    <Pricing/>
    <Getstarted/>
    <FAQ/>
    <Footer/>
    </>
    
  );
}
