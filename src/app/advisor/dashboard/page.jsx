"use client";

import WelcomeCard from "@/components/features/advisor/dashboard/welcome-card";
import ProfileProgress from "@/components/features/advisor/dashboard/profile-progress";
import StatsCards from "@/components/features/advisor/dashboard/stats-cards";
import ScoreSection from "@/components/features/advisor/dashboard/score-section";
import Analytics from "@/components/features/advisor/dashboard/analytics";
import QuickActions from "@/components/features/advisor/dashboard/quick-actions";
import ImproveScore from "@/components/features/advisor/dashboard/improve-score";
import RecentActivity from "@/components/features/advisor/dashboard/recent-activity";

export default function AdvisorDashboardPage() {
  return (
    <div className="bg-[#F8F6F1] min-h-screen w-full flex flex-col">
      <div className="p-6">
        <div className="mx-auto space-y-6">
          <WelcomeCard />
          <ProfileProgress />
          <StatsCards />


          <QuickActions />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ScoreSection />
            {/* <Analytics /> */}
            <ImproveScore />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-10">

            {/* <RecentActivity /> */}
          </div>
        </div>
      </div>
    </div>
  );
}
