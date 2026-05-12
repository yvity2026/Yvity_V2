"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Skeleton from "@/app/components/skeleton/Skeleton";
import AchievementCard from "@/components/features/advisor/achievements/achievement-card";
import AchievementDeleteModal from "@/components/features/advisor/achievements/achievement-delete-modal";
import { achievementsData } from "@/components/features/advisor/achievements/achievementsData";
import AchievementFormModal from "@/components/features/advisor/achievements/achievement-form-modal";
import InfoBanner from "@/components/features/advisor/achievements/info-banner";
import { useModal } from "@/context/ModalContext";

function AchievementCardSkeleton() {
  return (
    <div className="bg-white border-t-[5px] border-[#00796B] rounded-[16px] p-3 sm:p-5 lg:p-7 flex items-start gap-2 lg:gap-3 shadow-sm">
      <Skeleton className="h-10 w-10 rounded-[12px] flex-shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-5 w-40 rounded-md" />
        <div className="mt-2 space-y-2">
          <Skeleton className="h-3 w-full rounded-md" />
          <Skeleton className="h-3 w-[85%] rounded-md" />
        </div>
        <Skeleton className="h-4 w-24 rounded-md mt-4" />
        <div className="flex items-center gap-3 mt-3">
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function AchievementsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingAchievement, setDeletingAchievement] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);
  const { trigger, clearTrigger } = useModal();
  const [isAcheivementModal, setIsAcheivementModal] = useState(false);

  useEffect(() => {
    if (trigger === "ADD_ACHIEVEMENT") {
      setEditingAchievement(null);
      setIsAcheivementModal(true);
      clearTrigger();
    }
  }, [trigger, clearTrigger]);

  const handleEditClick = (achievement) => {
    setEditingAchievement(achievement);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (achievement) => {
    setDeletingAchievement(achievement);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAchievement(null);
    setIsAcheivementModal(false);
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletingAchievement(null);
  };

  const fetchAchievements = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/advisor/achievements", {
        cache: "no-store",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch achievements");
      }

      setAchievements(Array.isArray(data.achievements) ? data.achievements : []);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to fetch achievements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const handleFormSubmit = async () => {
    await fetchAchievements();
  };

  const handleDeleteSubmit = async (achievement) => {
    const toastId = toast.loading("Deleting...");

    try {
      const res = await fetch(`/api/advisor/achievements/${achievement.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Delete failed");
      }

      toast.success("Deleted successfully", { id: toastId });
      await fetchAchievements();
      handleCloseDeleteModal();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong", { id: toastId });
    }
  };

  return (
    <div className="bg-[#F8F6F1] min-h-screen w-full flex flex-col">
      <AchievementFormModal
        isOpen={isAcheivementModal}
        onClose={() => setIsAcheivementModal(false)}
        onSubmit={handleFormSubmit}
      />

      <div className="p-4 md:p-6 lg:p-10 xl:px-15 space-y-6 mx-auto w-full pb-12">
        <InfoBanner />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <AchievementCardSkeleton key={`achievement-skeleton-${index}`} />
              ))
            : achievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                data={{
                  id: achievement.id,
                  icon: achievement.icon || "🏆",
                  type: achievement.type,
                  image: achievement.image_url,
                  iconBg: "bg-[#FEF3C7]",
                  title: achievement.title,
                  description: achievement.description || "Certificate uploaded",
                  highlightText: achievement.achievement_year || "",
                }}
                onEditClick={() =>
                  handleEditClick({
                    id: achievement.id,
                    title: achievement.title,
                    type: achievement.type || "",
                    image_url: achievement.image_url || "",
                    organisation: achievement.organisation || "",
                    year: achievement.achievement_year || "",
                    description: achievement.description || "",
                    icon: achievement.icon || "🏆",
                  })
                }
                onDeleteClick={() => handleDeleteClick(achievement)}
                ShowActions={true}
              />
            ))}
        </div>
      </div>

      <AchievementFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialData={editingAchievement}
        onSubmit={handleFormSubmit}
      />

      <AchievementDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        achievement={deletingAchievement}
        onDelete={handleDeleteSubmit}
      />
    </div>
  );
}

