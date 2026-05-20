"use client";
import React, { useEffect, useRef, useState } from "react";
import { HiOutlineHome } from "react-icons/hi";
import { FiUser, FiLogOut, FiMenu, FiX, FiShield } from "react-icons/fi";
import { IoNotificationsOutline } from "react-icons/io5";
import AdvisorProfileModal from "./modals/AdvisorProfileModal";
import AdvisorFormModal from "./modals/AdvisorFormModal";
import SuccessReviewModal from "./modals/SuccessReviewModal";
import Image from "next/image";
import Skeleton from "@/app/components/skeleton/Skeleton";
import { useAuth } from "@/context/AuthUserContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import PricingModal from "./modals/PricingSelectionPlan";
import AdvisorIrdaiModal from "./modals/AdvisorIrdaiModal";

const Header = () => {
  const router = useRouter();
  const { user, advisor, loading, setUser, setAdvisor } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isIrdaiSubmitting, setIsIrdaiSubmitting] = useState(false);
  const [pendingIrdaiUpload, setPendingIrdaiUpload] = useState(false);
  const profileSubmitInFlightRef = useRef(false);
  const normalizedCertificateUrl =
    typeof advisor?.iridai_certificate_url === "string"
      ? advisor.iridai_certificate_url.trim()
      : "";
  const rejectedReason =
    typeof advisor?.irdai_rejected_reason === "string"
      ? advisor.irdai_rejected_reason.trim()
      : "";
  const hasIrdaiCertificate =
    Boolean(normalizedCertificateUrl) &&
    normalizedCertificateUrl.toLowerCase() !== "pending";
  const hasPaidPlan =
    advisor?.subscription_plan === "silver" || advisor?.subscription_plan === "gold";
  const canAccessDashboard =
    user?.roles?.includes("advisor") &&
    advisor?.profile_status &&
    advisor?.account_status === "active";
  const needsIrdaiUpload =
    hasPaidPlan && !hasIrdaiCertificate && !canAccessDashboard;
  const shouldPromptIrdaiUpload = needsIrdaiUpload || pendingIrdaiUpload;
  const isIrdaiRejected =
    advisor?.account_status === "action_required" && !canAccessDashboard;
  const isUnderReview =
    advisor?.account_status === "under_review" &&
    hasIrdaiCertificate &&
    !canAccessDashboard;
  const userInitial = user?.name?.charAt(0)?.toUpperCase() || "A";

  const clearBrowserCookies = () => {
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0]?.trim();
      if (!name) return;

      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    });
  };

  const handleLogout = async () => {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);
      const res = await fetch("/api/auth/logout", { method: "POST" });
      const data = await res.json().catch(() => ({}));

      clearBrowserCookies();
      if (setUser) setUser(null);
      window.location.href = data.redirect_url || "/";
    } catch (error) {
      console.error("Logout failed:", error);
      clearBrowserCookies();
      if (setUser) setUser(null);
      window.location.href = "/";
    }
  };

  const refreshAuthState = async () => {
    const [userRes, advisorRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/advisor/auth/me"),
    ]);

    if (userRes.ok) {
      const userResult = await userRes.json();
      setUser?.(userResult?.data || null);
    }

    if (advisorRes.ok) {
      const advisorResult = await advisorRes.json();
      setAdvisor?.(advisorResult?.data || null);
    }
  };

  const MODALS = {
    PROFILE: "profile",
    FORM: "form",
    PLAN: "plan",
    IRDAI: "irdai",
    SUCCESS: "success",
  };
  const [profileFormData, setProfileFormData] = useState({});

  const updateStep = (data) => {
    setProfileFormData((prev) => ({
      ...prev,
      ...data,
    }));
  };

  const handleProfileSetupSubmit = async (payload) => {
    if (profileSubmitInFlightRef.current) {
      return false;
    }

    try {
      profileSubmitInFlightRef.current = true;
      toast.loading("Processing profile setup...", { id: "profile" });
      setIsSubmitting(true);
      return await saveProfileData(payload);
    } catch (err) {
      console.error("[PROFILE_SETUP_ERROR]", err.message);
      toast.error("Unexpected error during profile setup", { id: "profile" });
      return false;
    } finally {
      profileSubmitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const readFileAsBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(new Error("Failed to read certificate file"));
      reader.readAsDataURL(file);
    });

  const handleIrdaiSubmit = async ({ licenseNumber, certificateFile }) => {
    try {
      setIsIrdaiSubmitting(true);
      toast.loading("Uploading IRDAI certificate...", { id: "irdai" });

      const base64Data = await readFileAsBase64(certificateFile);

      const uploadRes = await fetch("/api/customer/upload-cert", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: certificateFile.name,
          fileType: certificateFile.type,
          fileBuffer: base64Data,
        }),
      });

      const uploadData = await uploadRes.json().catch(() => ({}));

      if (!uploadRes.ok) {
        throw new Error(uploadData?.error || "Certificate upload failed");
      }

      toast.loading("Submitting IRDAI details...", { id: "irdai" });

      const saveRes = await fetch("/api/customer/setprofile/irdai", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          license_number: licenseNumber,
          certificate_url: uploadData.url,
        }),
      });

      const saveData = await saveRes.json().catch(() => ({}));

      if (!saveRes.ok || !saveData?.success) {
        throw new Error(saveData?.message || "Failed to submit IRDAI details");
      }

      await refreshAuthState().catch((error) => {
        console.error("Failed to refresh auth state:", error);
      });

      toast.success("IRDAI details submitted for review", { id: "irdai" });
      setPendingIrdaiUpload(false);
      setActiveModal(null);
      setSelectedPlan(null);
      setProfileFormData({});
    } catch (error) {
      console.error("Failed to submit IRDAI details:", error);
      toast.error(error?.message || "Failed to submit IRDAI details", {
        id: "irdai",
      });
    } finally {
      setIsIrdaiSubmitting(false);
    }
  };

  // Extract profile save logic for reusability
  const saveProfileData = async (payload) => {
    toast.loading("Saving profile details...", { id: "profile" });
    const profileDesignation =
      payload.designation || payload.services?.[0]?.designation;

    const res = await fetch("/api/customer/setprofile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        advisor_role_id: payload.advisor_role_id, // Use correct field name
        services: payload.services,
        bio: payload.bio,
        designation: profileDesignation,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data?.message || "Failed to save profile", {
        id: "profile",
      });
      return false;
    }

    toast.success("Profile created successfully 🎉", {
      id: "profile",
    });

    return true;
  };

  const [roles, setRoles] = useState([]);

  // Fetch roles from API
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await fetch("/api/customer/roles");
        const result = await response.json();

        if (result.success && result.data) {
          const formattedRoles = result.data.map((role) => ({
            id: role.id,
            title: role.title,
            desc: role.description,
            iconName: role.icon,
            isAvailable: role.is_available,
          }));
          setRoles(formattedRoles);
        }
      } catch (error) {
        console.error("Error fetching roles:", error);
        toast.error("Failed to load roles");
      }
    };

    fetchRoles();
  }, []);

  return (
    <>
      {loading ? (
        <nav className="bg-white border-b border-gray-200 pt-2 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-20 shadow-sm md:min-h-[70px] relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-gradient-to-r after:from-[#0D6060] after:to-[#F59E0B]">
          <div className="h-full mx-auto flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Skeleton className="w-[90px] h-[40px] rounded-md" />
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-8">
              {/* Home */}
              {/* <div className="flex items-center gap-2">
                <Skeleton className="w-5 h-5 rounded" />
                <Skeleton className="w-16 h-4 rounded" />
              </div> */}

              {/* Button */}
              <Skeleton className="w-32 h-9 rounded-md" />

              {/* Right Section */}
              <div className="flex items-center gap-4 pl-4">
                <div className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-6">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <Skeleton className="w-10 h-10 rounded-full" />
                </div>

                <div className="flex items-center gap-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="w-16 h-4 rounded" />
                </div>
              </div>
            </div>

            {/* Mobile */}
            <div className="md:hidden flex items-center">
              <Skeleton className="w-8 h-8 rounded" />
            </div>
          </div>
        </nav>
      ) : (
        <nav className=" w-full bg-white border-b border-gray-200 pt-2 px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-20 md:min-h-[70px] shadow-sm relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-gradient-to-r after:from-[#0D6060] after:to-[#F59E0B]">
          <div className="h-full mx-auto flex items-center justify-between ">
            <div className="flex flex-col items-center space-x-2">
              <Image
                src="/images/yvity.png"
                height={100}
                width={100}
                alt="Navbarlogo"
              />
              <p className="text-[10px] text-[#F59E0B] font-bold font-cormorant">
                Credibility that connects
              </p>
            </div>

            <div className="hidden md:flex items-center gap-4">
              {/* <button className="flex items-center px-4 py-1 gap-2 hover:text-black transition text-[clamp(10px,1vw,14px)] leading-[16px] font-medium text-[var(--headings-important-text,#111827)] cursor-pointer">
                <HiOutlineHome size={20} />
                <span className="font-medium">Home</span>
              </button> */}

              {canAccessDashboard ? (
                <button
                  className="flex items-center gap-2 bg-[#0A4A4A] hover:bg-[#083c3c] text-white px-4 py-2 rounded-md text-sm font-semibold transition shadow-sm cursor-pointer"
                  onClick={() => router.push("/advisor/dashboard")}
                >
                  {" "}
                  <span className="font-medium">My Dashboard</span>
                </button>
              ) : isIrdaiRejected ? (
                <div className="flex items-center gap-3 rounded-lg border border-[#D97706]/20 bg-[#FFF7ED] px-4 py-2 shadow-sm">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B]/10">
                    <FiShield className="text-[#D97706]" size={10} />
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold text-[#B45309]">
                      IRDAI Re-upload Required
                    </span>
                    <span className="max-w-[220px] truncate text-[8px] text-gray-600">
                      {rejectedReason || "Your IRDAI submission was rejected. Please re-upload the certificate."}
                    </span>
                  </div>
                  <button
                    className="ml-2 rounded-md bg-[#F59E0B] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[#d88c0a]"
                    onClick={() => setActiveModal(MODALS.IRDAI)}
                  >
                    Re-upload
                  </button>
                </div>
              ) : shouldPromptIrdaiUpload ? (
                <button
                  className="flex items-center gap-2 bg-[#F59E0B] hover:bg-[#d88c0a] text-white px-4 py-2 rounded-md text-sm font-semibold transition shadow-sm cursor-pointer"
                  onClick={() => setActiveModal(MODALS.IRDAI)}
                >
                  <FiShield size={16} />
                  <span className="font-medium">Upload IRDAI Details</span>
                </button>
              ) : isUnderReview ? (
                <div className="flex items-center gap-3 rounded-lg border border-[#0A4A4A]/20 bg-[#E6F4F4] px-4 py-1 shadow-sm">
                  <motion.div
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0A4A4A]/10"
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [1, 0.7, 1],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <FiShield className="text-[#0A4A4A]" size={10} />
                  </motion.div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold text-[#0A4A4A]">
                      Profile Under Review
                    </span>
                    <span className="max-w-[220px] text-[8px] text-gray-600">
                      Your IRDAI details have been submitted. Verification takes
                      24-48 hours.
                    </span>
                  </div>
                </div>
              ) : (
                //  !user?.roles?.includes("advisor") &&
                //   !advisor?.profile_status &&
                //   advisor?.account_status === "under_review" ? (
                //   <div className="flex items-center gap-3 bg-[#E6F4F4] border border-[#0A4A4A]/20 px-4 py-1 rounded-lg shadow-sm">
                //     {/* Animated Shield */}
                //     <motion.div
                //       className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0A4A4A]/10"
                //       animate={{
                //         scale: [1, 1.1, 1],
                //         opacity: [1, 0.7, 1],
                //       }}
                //       transition={{
                //         duration: 1.5,
                //         repeat: Infinity,
                //         ease: "easeInOut",
                //       }}
                //     >
                //       <FiShield className="text-[#0A4A4A]" size={10} />
                //     </motion.div>

                //     {/* Text */}
                //     <div className="flex flex-col leading-tight">
                //       <span className="text-xs font-semibold text-[#0A4A4A]">
                //         Profile Under Review
                //       </span>
                //       <span className="text-[8px] text-gray-600 max-w-[220px]">
                //         Your IRDAI details have been submitted. Verification takes
                //         24–48 hours.
                //       </span>
                //     </div>
                //   </div>
                // ) :
                <button
                  className="flex items-center gap-2  text-[clamp(10px,1vw,14px)] leading-[16px] px-2 py-1 font-medium text-[#111827] cursor-pointer"
                  onClick={() => setActiveModal(MODALS.PROFILE)}
                >
                  <FiUser size={20} />
                  <span className="font-medium">Setup My Profile</span>
                </button>
              )}

              <div className="flex items-center gap-4 pl-4">
                <div className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-6">
                  <div className="relative shrink-0 h-9.75 w-9.75 p-2 bg-gray-50 rounded-full border border-gray-100 cursor-pointer ring-[1px] ring-[#E4E2DB]">
                    <IoNotificationsOutline
                      size={22}
                      className="text-gray-600"
                    />
                    <span className="absolute top-2 right-2.5 w-2 h-2 bg-orange-400 rounded-full border border-white"></span>
                  </div>

                  <div className="relative shrink-0 h-[38px] w-[38px] p-2 bg-[#004D4D] text-white flex items-center justify-center rounded-full font-semibold cursor-pointer ring-[2px] ring-[#197272] overflow-hidden">
                    {user?.selfie_url ? (
                      <Image
                        src={user.selfie_url}
                        fill
                        alt="profile"
                        sizes="38px"
                        className="object-cover"
                      />
                    ) : (
                      <span>{userInitial}</span>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="flex items-center gap-2 text-[clamp(10px,1vw,14px)] leading-[16px] font-medium text-[#EF5555] font-poppins cursor-pointer px-2 py-1 disabled:opacity-60 disabled:cursor-wait"
                >
                  <FiLogOut size={20} />
                  {logoutLoading ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>

            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-600"
              >
                {isOpen ? <FiX size={28} /> : <FiMenu size={28} />}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                key="mobile-menu"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{
                  height: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
                  opacity: { duration: 0.2 },
                }}
                className="md:hidden overflow-hidden"
              >
                <div className="mt-4 space-y-2 pb-4 border-t pt-4">
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-2 py-2 text-gray-700 border-b text-left cursor-pointer"
                    onClick={() => {
                      setIsOpen(false);
                      router.push("/");
                    }}
                  >
                    <HiOutlineHome size={20} /> Home
                  </button>

                  {canAccessDashboard ? (
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 px-2 py-2 bg-[#0A4A4A] hover:bg-[#083c3c] text-white border-b text-left cursor-pointer"
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/advisor/dashboard");
                      }}
                    >
                      <FiShield size={20} /> My Dashboard
                    </button>
                  ) : isIrdaiRejected ? (
                    <div className="w-full border-b px-2 py-2 text-left">
                      <div className="rounded-lg bg-[#FFF7ED] px-3 py-3 text-[#B45309]">
                        <div className="flex items-center gap-3">
                          <FiShield size={20} />
                          <div className="leading-tight">
                            <p className="text-sm font-semibold">
                              IRDAI Re-upload Required
                            </p>
                            <p className="text-xs text-gray-600">
                              {rejectedReason || "Your IRDAI submission was rejected. Please re-upload the certificate."}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="mt-3 rounded-md bg-[#F59E0B] px-3 py-2 text-xs font-semibold text-white"
                          onClick={() => {
                            setIsOpen(false);
                            setActiveModal(MODALS.IRDAI);
                          }}
                        >
                          Re-upload IRDAI
                        </button>
                      </div>
                    </div>
                  ) : shouldPromptIrdaiUpload ? (
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 px-2 py-2 bg-[#F59E0B] hover:bg-[#d88c0a] text-white border-b text-left cursor-pointer"
                      onClick={() => {
                        setIsOpen(false);
                        setActiveModal(MODALS.IRDAI);
                      }}
                    >
                      <FiShield size={20} /> Upload IRDAI Details
                    </button>
                  ) : isUnderReview ? (
                    <div className="w-full border-b px-2 py-2 text-left">
                      <div className="flex items-center gap-3 rounded-lg bg-[#E6F4F4] px-3 py-2 text-[#0A4A4A]">
                        <FiShield size={20} />
                        <div className="leading-tight">
                          <p className="text-sm font-semibold">
                            Profile Under Review
                          </p>
                          <p className="text-xs text-gray-600">
                            Waiting for admin approval
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="w-full flex items-center gap-3 px-2 py-2 text-gray-700 border-b text-left cursor-pointer"
                      onClick={() => {
                        setIsOpen(false);
                        setActiveModal(MODALS.PROFILE);
                      }}
                    >
                      <FiUser size={20} /> Setup My Profile
                    </button>
                  )}

                  <div className="flex items-center justify-between px-2 pt-2">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-8 bg-[#004D4D] text-white flex items-center justify-center rounded-full text-xs overflow-hidden">
                        {user?.selfie_url ? (
                          <Image
                            src={user.selfie_url}
                            fill
                            alt="profile"
                            sizes="32px"
                            className="object-cover"
                          />
                        ) : (
                          <span>{userInitial}</span>
                        )}
                      </div>
                      <div className="relative shrink-0 h-8 w-8 flex items-center justify-center rounded-full border border-gray-100 bg-gray-50 text-gray-600">
                        <IoNotificationsOutline size={18} />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-400 rounded-full border border-white"></span>
                      </div>
                    </div>

                    <button 
                      onClick={handleLogout}
                      disabled={logoutLoading}
                      className="text-red-500 flex items-center gap-1 disabled:opacity-60 disabled:cursor-wait"
                    >
                      <FiLogOut /> {logoutLoading ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {activeModal === MODALS.PROFILE && (
            <AdvisorProfileModal
              isOpen={true}
              onClose={() => !isSubmitting && setActiveModal(null)}
              form={profileFormData}
              onContinue={(selectedRoleId) => {
                updateStep({ advisor_role_id: selectedRoleId });
                setActiveModal(MODALS.FORM);
              }}
              roles={roles}
            />
          )}

          {activeModal === MODALS.FORM && (
            <AdvisorFormModal
              isOpen={true}
              onClose={() => setActiveModal(null)}
              form={profileFormData}
              isSubmitting={isSubmitting}
              onContinue={async (formdata) => {
                const updated = {
                  ...profileFormData,
                  ...formdata,
                };

                setProfileFormData(updated);
                setActiveModal(MODALS.PLAN);
              }}
              onBack={() => setActiveModal(MODALS.PROFILE)}
            />
          )}

          {activeModal === MODALS.PLAN && (
            <>
              <PricingModal
                isOpen={true}
                userName={user?.name}
                userEmail={user?.email}
                userMobile={user?.mobile || user?.mobile_number}
                onClose={() => {
                  setActiveModal(null);
                  setSelectedPlan(null);
                }}
                form={profileFormData}
                onPlanSelected={(planName) => setSelectedPlan(planName)}
                onPaymentSuccess={async ({ plan }) => {
                  if (plan === "free") {
                    await refreshAuthState().catch((error) => {
                      console.error("Failed to refresh auth state:", error);
                    });
                    setActiveModal(MODALS.SUCCESS);
                    setTimeout(() => {
                      setSelectedPlan(null);
                      setProfileFormData({});
                    }, 2000);
                    return;
                  }

                  const success = await handleProfileSetupSubmit(profileFormData);
                  if (!success) {
                    return;
                  }

                  setPendingIrdaiUpload(true);
                  setActiveModal(MODALS.IRDAI);
                }}
                onPaymentError={() => {
                  toast.error("Payment failed. Please try again.");
                }}
              />
            </>
          )}

          {activeModal === MODALS.IRDAI && (
            <AdvisorIrdaiModal
              isOpen={true}
              isSubmitting={isIrdaiSubmitting}
              rejectedReason={isIrdaiRejected ? rejectedReason : ""}
              onClose={() => {
                if (!isIrdaiSubmitting) {
                  setActiveModal(null);
                  setSelectedPlan(null);
                }
              }}
              onBack={() => setActiveModal(MODALS.PLAN)}
              onSubmit={handleIrdaiSubmit}
            />
          )}

          {activeModal === MODALS.SUCCESS && (
            <SuccessReviewModal
              isOpen={true}
              onClose={() => setActiveModal(null)}
            />
          )}
        </nav>
      )}
    </>
  );
};

export default Header;
