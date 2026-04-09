import HowItWorks from "@/app/components/home/HowItWorks";
import DiscoverAdvisors from "@/app/components/home/DiscoverAdvisors";
import Testimonials from "@/app/components/home/Testimonials";
import FAQ from "@/app/components/home/FAQ";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <HowItWorks />
      <DiscoverAdvisors />
      <Testimonials />
      <FAQ />
    </main>
  );
}
