"use client";

import { useAuth } from "@/context/AuthUserContext";
import { useState } from "react";
import toast from "react-hot-toast";
import { SettingsCard, ToggleRow } from "./settings-ui";

export default function PrivacyPreferences() {
  const { advisor, setAdvisor } = useAuth();
  const [isUpdatingContactDetails, setIsUpdatingContactDetails] = useState(false);

  const handleContactDetailsToggle = async (nextActive) => {
    if (isUpdatingContactDetails) return;

    setIsUpdatingContactDetails(true);

    try {
      const res = await fetch("/api/advisor/profile/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          show_contactdetails: nextActive,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Update failed");
      }

      if (data.data?.advisor) {
        setAdvisor(data.data.advisor);
      }
    } catch (error) {
      toast.error(error.message || "Failed to update contact visibility");
      setAdvisor((prev) =>
        prev
          ? {
              ...prev,
              show_contactdetails: !nextActive,
            }
          : prev,
      );
    } finally {
      setIsUpdatingContactDetails(false);
    }
  };

  return (
    <SettingsCard title="Notification Preferences">
      <ToggleRow
        icon="🔍"
        iconBg="bg-[#FEF3C7]"
        title="Directory Listing"
        subtitle="Appear in YVITY advisor search results"
        isActive={true}
        onToggle={() => {}}
      />
      <ToggleRow
        icon="📞"
        iconBg="bg-[#E0F2FE]"
        title="Show Contact Details"
        subtitle="Mobile and email visible on public profile"
        isActive={Boolean(advisor?.show_contactdetails)}
        onToggle={handleContactDetailsToggle}
      />
    </SettingsCard>
  );
}
