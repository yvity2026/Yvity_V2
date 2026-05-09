"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthUserContext";
import { useState, useEffect, useMemo } from "react";

export default function ProfileProgress() {
  const router = useRouter();
  const { user } = useAuth();
  const [sectionCounts, setSectionCounts] = useState(null);

  useEffect(() => {
    if (!user?.id) return;

    async function fetchCounts() {
      try {
        const [journeyRes, servicesRes, achievementsRes, galleryRes, testimonialsRes] =
          await Promise.all([
            fetch("/api/advisor/journey"),
            fetch("/api/advisor/services"),
            fetch("/api/advisor/achievements"),
            fetch("/api/advisor/gallery"),
            fetch("/api/advisor/testimonials"),
          ]);

        const journeyData = await journeyRes.json();
        const servicesData = await servicesRes.json();
        const achievementsData = await achievementsRes.json();
        const galleryData = await galleryRes.json();
        const testimonialsData = await testimonialsRes.json();

        setSectionCounts({
          journey: Array.isArray(journeyData) ? journeyData.length : 0,
          services: Array.isArray(servicesData?.services) ? servicesData.services.length : 0,
          achievements: Array.isArray(achievementsData?.achievements) ? achievementsData.achievements.length : 0,
          gallery: Array.isArray(galleryData?.data) ? galleryData.data.length : 0,
          testimonials: Array.isArray(testimonialsData?.data) ? testimonialsData.data.length : 0,
        });
      } catch (err) {
        console.error("Failed to fetch profile progress:", err);
      }
    }

    fetchCounts();
  }, [user?.id]);

  const { percentage, remaining } = useMemo(() => {
    if (!sectionCounts) return { percentage: 0, remaining: 100 };

    let filled = 0;
    if (sectionCounts.journey > 0) filled += 20;
    if (sectionCounts.services > 0) filled += 20;
    if (sectionCounts.achievements > 0) filled += 20;
    if (sectionCounts.gallery > 0) filled += 20;
    if (sectionCounts.testimonials > 0) filled += 20;

    return { percentage: filled, remaining: 100 - filled };
  }, [sectionCounts]);

  return (
    <div className="bg-white rounded-2xl p-4 lg:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm border border-gray-100 font-poppins">
      <div className="flex items-center gap-4">
        <div className="text-2xl">💪</div>
        <div>
          <p className="font-bold text-[#111827] text-[clamp(12px,1.5vw,16px)]">
            Profile is {percentage}% Complete
          </p>
          
        </div>
      </div>

      <div className="flex flex-col lg:flex-row sm:items-end gap-6 w-full md:w-auto">
        <div className="w-full sm:w-64">
          <div className="flex justify-between items-baseline mb-2">
            <span className="font-bold text-[#0A4A4A] text-[clamp(12px,1.5vw,16px)]">{percentage}%</span>
            {remaining > 0 && (
              <span className="text-[clamp(10px,1vw,14px)] font-medium text-[#6B7280]">+{remaining}% to go</span>
            )}
          </div>
          <div className="w-full h-2 bg-[#E8F4F4] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#124B48] rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        {remaining > 0 && (
          <button className="bg-[#0A4A4A] hover:bg-[#076868] hover:shadow-[0_0_8px_2px_rgba(13,96,96,0.25)] transition-colors text-[#F59E0B] px-6 py-2.5 rounded-lg font-medium whitespace-nowrap text-[clamp(10px,1vw,14px)] cursor-pointer" onClick={() => router.push("/advisor/profile")}>
            Complete Now
          </button>
        )}
      </div>
    </div>
  );
}
