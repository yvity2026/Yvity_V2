"use client";
import Skeleton from "@/app/components/skeleton/Skeleton";
import Toggle from "@/app/components/ui/ToggleButton";
import { useAuth } from "@/context/AuthUserContext";
import { CheckCircle } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaImage } from "react-icons/fa";
import { CgGirl } from "react-icons/cg";
import { CiGlobe } from "react-icons/ci";
import {
  FaCamera,
  FaFile,
  FaFolder,
  FaLightbulb,
  FaLock,
  FaPen,
  FaTrophy,
  FaUser,
} from "react-icons/fa";
import { FaTriangleExclamation } from "react-icons/fa6";
import { FiEye } from "react-icons/fi";
import { IoIosCamera, IoMdChatboxes } from "react-icons/io";
import { IoShieldHalfOutline } from "react-icons/io5";
import { MdClose } from "react-icons/md";
import { TfiGallery } from "react-icons/tfi";

const page = () => {
  const { user, setUser, advisor, setAdvisor, loading } = useAuth();
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isSelfieUploading, setIsSelfieUploading] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const uploadInputRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const [isUpload, setIsUpload] = useState(false);
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [formdata, setFormData] = useState({
    name: "",
    email: "",
    dob: "",
    gender: "",
    city: "",
    mobile: "",
    profession: "",
    irdai_number: "",
  });

  const stopCamera = () => {
    const stream = cameraStreamRef.current || videoRef.current?.srcObject;

    if (stream && typeof stream.getTracks === "function") {
      stream.getTracks().forEach((track) => track.stop());
    }

    cameraStreamRef.current = null;

    if (videoRef.current) {
      videoRef.current.pause?.();
      videoRef.current.srcObject = null;
    }

    setIsCameraReady(false);
    setIsCameraOpen(false);
  };

  const updatePreviewFile = (nextFile) => {
    setFile(nextFile);
    setPreview((currentPreview) => {
      if (currentPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }

      return nextFile ? URL.createObjectURL(nextFile) : null;
    });

    if (!nextFile && uploadInputRef.current) {
      uploadInputRef.current.value = "";
    }
  };

  const closeSelfieModal = () => {
    stopCamera();
    updatePreviewFile(null);
    setIsUpload(false);
  };

  //start camera
  const startCamera = async () => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      toast.error("Camera is not supported on this device");
      return;
    }

    stopCamera();
    updatePreviewFile(null);
    setIsCameraReady(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });

      cameraStreamRef.current = stream;
      setIsCameraOpen(true);
    } catch (err) {
      toast.error("Camera access denied");
      setIsCameraOpen(false);
    }
  };

  // start video
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    if (!isCameraReady || !video.videoWidth || !video.videoHeight) {
      toast.error("Camera is still loading. Please wait a moment.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx?.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;

      const file = new File([blob], "selfie.png", { type: "image/png" });
      updatePreviewFile(file);
      stopCamera();
    });
  };

  const uploadImage = async () => {
    if (!file || isSelfieUploading) return;

    const formData = new FormData();
    formData.append("image", file);

    const toastId = toast.loading("Updating profile photo...");

    try {
      setIsSelfieUploading(true);

      const res = await fetch("/api/advisor/selfie", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to update profile photo");
      }

      setUser((prev) => ({
        ...prev,
        selfie_url: result.data.selfie_url,
      }));
      toast.success("Profile photo updated successfully");
      closeSelfieModal();
    } catch (error) {
      toast.error(error.message || "Failed to update profile photo");
    } finally {
      toast.dismiss(toastId);
      setIsSelfieUploading(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  useEffect(() => {
    if (!isCameraOpen || !videoRef.current || !cameraStreamRef.current) return;

    const video = videoRef.current;
    video.srcObject = cameraStreamRef.current;
    video.muted = true;

    const handleLoadedMetadata = async () => {
      try {
        await video.play();
        setIsCameraReady(true);
      } catch {
        toast.error("Unable to start camera preview");
        stopCamera();
      }
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, [isCameraOpen]);

  const [isJourney, setIsJourney] = useState(false);
  const [isService, setIsService] = useState(false);
  const [isAchievement, setIsAchievement] = useState(false);
  const [isGallery, setIsGallery] = useState(false);
  const [isTestimonial, setIsTestimonial] = useState(false);
  const [isProfile, setIsProfile] = useState(false);
  const hasShownLoadError = useRef(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formdata.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formdata.email) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formdata.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formdata.dob) {
      newErrors.dob = "Date of birth is required";
    }

    if (!formdata.gender) {
      newErrors.gender = "Please select gender";
    }

    if (!formdata.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formdata.mobile) {
      newErrors.mobile = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(formdata.mobile)) {
      newErrors.mobile = "Invalid phone number";
    }

    // IRDAI - exactly 7 digits
    if (!formdata.irdai_number.trim()) {
      newErrors.irdai_number = "License number is required";
    } 
    // else if (!/^\d{7}$/.test(formdata.irdai_number.trim())) {
    //   newErrors.irdai_number = "License number must be exactly 7 digits";
    // }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error("Please fill all the details");
      return;
    }
    const toastId = toast.loading("Saving profile changes...");
    try {
      const res = await fetch("/api/advisor/profile/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formdata,
          services: [
            {
              license: formdata.irdai_number,
            },
          ],
          ispublic_professional: isJourney,
          ispublic_services: isService,
          ispublic_achievements: isAchievement,
          ispublic_gallery: isGallery,
          ispublic_testimonials: isTestimonial,
          ispublic_profile: isProfile,
        }),
      });

      let data;

      try {
        data = await res.json();
      } catch {
        throw new Error("Invalid JSON response");
      }

      if (!res.ok || !data.success) {
        toast.dismiss(toastId);
        toast.error(data.message || "Update failed ❌");
        return;
      }

      toast.success(data.message || "Profile updated successfully ✅");

      toast.dismiss(toastId);

      if (data.data?.user) {
        setUser(data.data.user);
      }

      if (data.data?.advisor) {
        setAdvisor(data.data.advisor);
      }
    } catch (err) {
      console.error(err);
      toast.dismiss(toastId);
      toast.error("Something went wrong ❌");
    }
  };

  useEffect(() => {
    if (!user) return;
    console.log(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      dob: user.dob || "",
      gender: user.gender || "",
      city: user.city || "",
      mobile: user.mobile || "",
      profession: user.profession || "",
      irdai_number: advisor?.services?.[0]?.license || "",
    });
  }, [user, advisor]);

  useEffect(() => {
    if (!advisor) return;
    console.log(advisor);
    setIsJourney(advisor.ispublic_professional);
    setIsService(advisor.ispublic_services);
    setIsAchievement(advisor.ispublic_achievements);
    setIsGallery(advisor.ispublic_gallery);
    setIsTestimonial(advisor.ispublic_testimonials);
    setIsProfile(advisor.ispublic_profile);
  }, [advisor]);

  useEffect(() => {
    if (loading || hasShownLoadError.current) return;

    if (!user) {
      toast.error("Failed to load profile data");
      hasShownLoadError.current = true;
    }
  }, [loading, user]);

  return (
    <div className="p-4 md:p-8 flex flex-col gap-4 md:gap-6">
      {/* stage-1 */}
      <div className="md:h-[212px] border flex flex-col p-4 sm:p-6 md:py-[34px] xl:pl-[30px] md:pr-[87px] gap-4 rounded-2xl bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center md:justify-start gap-2">
            {/* icon */}
            <Skeleton className="h-4 w-4 rounded-full" />

            {/* "Profile Photo" */}
            <Skeleton className="h-4 w-28" />

            {/* "- Last updated 6 months ago" */}
            <Skeleton className="h-4 w-40 hidden sm:block" />
          </div>
        ) : (
          <span className="flex items-center justify-center md:justify-start md:text-left gap-2 font-nunito text-sm md:text-[16px]">
            <IoIosCamera className="shrink-0 text-[16px] md:text-[18px]" />
            <p className="font-semibold font-poppins">Profile Photo</p> - Last
            updated 6 months ago
          </span>
        )}
        {/* <div className="w-[883px] flex flex-col md:flex-row items-center gap-[17px]"> */}
        <div className="w-full flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-[17px]">
          {/* profile image */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-26 md:h-26">
            {loading ? (
              <Skeleton className="w-26 h-26 rounded-full" />
            ) : (
              <>
                <div className=" w-[77px] h-[77px] md:w-26 md:h-26 rounded-full bg-blue-200 relative overflow-hidden ring-[3px] ring-[#E0F4F3] ">
                  {user?.selfie_url ? (
                    <Image
                      src={user.selfie_url}
                      fill
                      sizes="(min-width: 768px) 104px, 77px"
                      className="object-cover"
                      alt="User Selfie"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                      <span className="text-gray-600 text-sm">
                        {" "}
                        {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsUpload(true)}
                  className="absolute bottom-0 right-0 w-4 h-4 md:w-8 md:h-8 bg-[#0A4A4A] rounded-full flex items-center justify-center text-white shadow-md cursor-pointer"
                >
                  <FaPen size={14} className="text-[8px] md:text-[14px]" />
                </button>
              </>
            )}
            {/* edit icon */}
          </div>
          {loading ? (
            <div className="flex flex-col h-full justify-between items-center md:items-start gap-6 xl:gap-0 w-full">
              {/* Warning skeleton */}
              <div className="flex items-start gap-4 py-[12px] px-[10px] xl:pl-[21px] w-full rounded-lg border border-gray-200 bg-gray-100">
                {/* icon */}
                <Skeleton className="h-4 w-4 rounded-full mt-1" />

                {/* text lines */}
                <div className="flex flex-col gap-2 w-full">
                  <Skeleton className="h-3 w-[90%]" />
                  <Skeleton className="h-3 w-[80%]" />
                </div>
              </div>

              {/* Button skeleton */}
              <Skeleton className="h-[40px] w-full sm:w-[160px] rounded-lg" />
            </div>
          ) : (
            <div className="flex flex-col h-full justify-between items-center md:items-start gap-6 xl:gap-0">
              {/* ALERT BOX */}
              <span className="flex flex-col sm:flex-row sm:items-center text-left gap-3 py-3 px-3 xl:pl-[21px] text-amber-600 text-[11px] md:text-[14px] font-semibold leading-4 md:leading-5 font-nunito rounded-lg border border-[#ECE4C8] bg-[#FDF9ED] shadow-none">
                <FaTriangleExclamation className="shrink-0 text-[16px] md:text-lg" />

                <p className="leading-snug">
                  You can update your profile photo only once a year. Next
                  update will be available on your birthday.
                </p>
              </span>

              {/* BUTTON */}
              <button
                className="w-full sm:w-auto px-4 h-[40px] flex justify-center items-center gap-2 rounded-lg bg-[#0A4A4A] hover:bg-[#076868] hover:shadow-sm text-[#F8F6F1] text-[11px] md:text-[12px] font-semibold font-poppins cursor-pointer"
                onClick={() => setIsUpload(true)}
              >
                <FaCamera className="shrink-0 text-[13px] md:text-[15px]" />
                Update Selfie
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Banner Image Section */}
      <div className="border flex flex-col p-4 sm:p-6 md:py-[34px] xl:pl-[30px] md:pr-[87px] gap-4 rounded-2xl bg-white shadow-sm">
        {loading ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-[140px] w-full rounded-xl" />
          </div>
        ) : (
          <>
            <span className="flex items-center justify-center md:justify-start md:text-left gap-2 font-nunito text-sm md:text-[16px]">
              <FaImage className="shrink-0 text-[14px] md:text-[16px]" />
              <p className="font-semibold font-poppins">Banner Image</p>
              <span className="text-gray-400 text-[11px] md:text-xs font-normal">- Displayed behind your profile photo</span>
            </span>

            {/* Banner Preview */}
            <div className="relative w-full h-[140px] sm:h-[160px] rounded-xl overflow-hidden border border-[#DBE1E0]">
              {bannerPreview ? (
                <Image
                  src={bannerPreview}
                  alt="Banner preview"
                  fill
                  className="object-cover"
                />
              ) : user?.banner_image_url ? (
                <Image
                  src={user.banner_image_url}
                  alt="Current banner"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full relative">
                  <Image
                    src="/advisor_banner_image.jpg"
                    alt="Default banner"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-white/80 text-sm font-poppins bg-black/30 px-3 py-1 rounded-lg">No banner image set — default image will be used</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Hidden file input */}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="banner-upload-input"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (!selected) return;

                  if (selected.size > 5 * 1024 * 1024) {
                    toast.error("File size must be less than 5MB");
                    return;
                  }

                  setBannerFile(selected);
                  setBannerPreview(URL.createObjectURL(selected));
                }}
              />

              <button
                className="w-full sm:w-auto px-4 h-[40px] flex justify-center items-center gap-2 rounded-lg bg-[#0A4A4A] hover:bg-[#076868] hover:shadow-sm text-[#F8F6F1] text-[11px] md:text-[12px] font-semibold font-poppins cursor-pointer"
                onClick={() => document.getElementById("banner-upload-input").click()}
              >
                <FaImage className="shrink-0 text-[13px] md:text-[15px]" />
                {user?.banner_image_url ? "Change Banner" : "Upload Banner"}
              </button>

              {bannerFile && (
                <>
                  <button
                    disabled={bannerUploading}
                    className="w-full sm:w-auto px-4 h-[40px] flex justify-center items-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-[11px] md:text-[12px] font-semibold font-poppins cursor-pointer disabled:opacity-50"
                    onClick={async () => {
                      if (!bannerFile) return;
                      setBannerUploading(true);
                      const toastId = toast.loading("Uploading banner...");
                      try {
                        const fd = new FormData();
                        fd.append("image", bannerFile);
                        const res = await fetch("/api/advisor/banner", {
                          method: "POST",
                          body: fd,
                        });
                        const result = await res.json();
                        if (!res.ok || !result.success) {
                          throw new Error(result.message || "Upload failed");
                        }
                        toast.success("Banner updated successfully");
                        setUser((prev) => ({
                          ...prev,
                          banner_image_url: result.data.banner_image_url,
                        }));
                        setBannerFile(null);
                        setBannerPreview(null);
                      } catch (err) {
                        toast.error(err.message || "Failed to upload banner");
                      } finally {
                        toast.dismiss(toastId);
                        setBannerUploading(false);
                      }
                    }}
                  >
                    {bannerUploading ? "Saving..." : "Save Banner"}
                  </button>
                  <button
                    className="text-red-500 text-sm font-medium hover:underline cursor-pointer"
                    onClick={() => {
                      setBannerFile(null);
                      setBannerPreview(null);
                    }}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* stage-2 */}
      {/* <div className="h-[449px] bg-white pl-10 pr-[35px] py-[22px] rounded-2xl bg-white shadow-sm"> */}
      {loading ? (
        <div className="bg-white px-4 md:pl-10 md:pr-[35px] py-4 md:py-[22px] rounded-2xl shadow-sm">
          {/* Title */}
          <div className="flex items-center gap-2 mb-6">
            <Skeleton className="h-5 w-5 rounded-full" />
            <Skeleton className="h-5 w-40" />
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Input field skeleton */}
            {[1, 2, 3, 4, 5, 6].map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-32" /> {/* label */}
                <Skeleton className="h-11 w-full rounded-lg" /> {/* input */}
              </div>
            ))}

            {/* Gender special case */}
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <div className="flex gap-2 mt-2">
                <Skeleton className="h-10 flex-1 rounded-md" />
                <Skeleton className="h-10 flex-1 rounded-md" />
                <Skeleton className="h-10 flex-1 rounded-md" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white px-4 md:pl-10 md:pr-[35px] py-4 md:py-[22px] rounded-2xl shadow-sm">
          <span className=" text-[#111827] text-[15px] md:text-base font-bold leading-normal font-poppins flex items-center gap-2">
            <FaUser className="shrink-0 text-[14px] md:text-[16px]" />
            Basic Information
          </span>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-[24px]">
            {/* Full name */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Full name <p className="text-[#D11717]">*</p>
              </label>
              <input
                type="text"
                value={formdata.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Krishna Mohan"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito"
              />
              {errors.name && (
                <p className="text-red-500 text-xs">{errors.name}</p>
              )}
            </div>
            {/* DOB */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Date of Birth<p className="text-[#D11717]">*</p>
              </label>
              <input
                type="date"
                placeholder="15-06-1985"
                value={formdata.dob}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    dob: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito"
              />
              {errors.dob && (
                <p className="text-red-500 text-xs">{errors.dob}</p>
              )}
            </div>
            {/* Gender */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Gender<p className="text-[#D11717]">*</p>
              </label>

              <div className="flex gap-2 xl:gap-3 mt-2">
                {/* Male */}
                <label
                  className="flex items-center justify-center flex-1 h-10 px-3 sm:px-4 border border-[#DBE1E0] bg-[#FAFCFB] rounded-md cursor-pointer text-sm
hover:bg-gray-100 has-[:checked]:bg-[#0A4A4A] has-[:checked]:text-white"
                >
                  <input
                    type="radio"
                    name="gender"
                    checked={formdata.gender === "male"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        gender: e.target.value,
                      }))
                    }
                    value="male"
                    className="hidden w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[16px] px-4 md:px-[24px] text-sm md:text-base font-nunito "
                  />
                  <span className="flex items-center gap-1">
                    <FaUser />
                    Male
                  </span>
                </label>

                {/* Female */}
                <label
                  className="flex items-center justify-center flex-1 h-10 px-3 sm:px-4 border-[#DBE1E0] bg-[#FAFCFB]   border  rounded-md cursor-pointer text-sm
hover:bg-gray-100 has-[:checked]:bg-[#0A4A4A] has-[:checked]:text-white"
                >
                  <input
                    type="radio"
                    name="gender"
                    checked={formdata.gender === "female"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        gender: e.target.value,
                      }))
                    }
                    value="female"
                    className="hidden w-full rounded-lg border border-[##DBE1E0] bg-[#FAFCFB] py-3 md:py-[16px] px-4 md:px-[24px] text-sm md:text-base font-bold leading-4 font-nunito"
                  />
                  <span className="flex items-center gap-1">
                    <CgGirl />
                    Female
                  </span>
                </label>

                {/* Other */}
                <label
                  className="flex items-center justify-center flex-1 h-10 px-3 sm:px-4 border border-[#DBE1E0] bg-[#FAFCFB] rounded-md cursor-pointer text-sm
hover:bg-gray-100 has-[:checked]:bg-[#0A4A4A] has-[:checked]:text-white"
                >
                  <input
                    type="radio"
                    name="gender"
                    checked={formdata.gender === "other"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        gender: e.target.value,
                      }))
                    }
                    value="other"
                    className="hidden w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[16px] px-4 md:px-[24px] text-sm md:text-base font-nunito"
                  />
                  Other
                </label>
              </div>
            </div>
            {/* City/Location */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                City / Location<p className="text-[#D11717]">*</p>
              </label>
              <input
                type="text"
                value={formdata.city}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    city: e.target.value,
                  }))
                }
                placeholder="Nellore, AP"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito"
              />
              {errors.city && (
                <p className="text-red-500 text-xs">{errors.city}</p>
              )}
            </div>
            {/* email */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Email<p className="text-[#D11717]">*</p>
              </label>
              <input
                type="email"
                value={formdata.email}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                placeholder="Krishna@email.com"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito"
              />
              {errors.email && (
                <p className="text-red-500 text-xs">{errors.emain}</p>
              )}
            </div>
            {/* mobile */}
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Phone Number<p className="text-[#D11717]">*</p>
              </label>
              <input
                type="tel"
                value={formdata.mobile}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    mobile: e.target.value,
                  }))
                }
                placeholder="+91  9876543210"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito"
              />
              {errors.mobile && (
                <p className="text-red-500 text-xs">{errors.mobile}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                IRDAI License Number <p className="text-[#D11717]">*</p>
                <a
                  href="https://irdai.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary-900 font-nunito text-xs font-semibold hover:text-blue-700 underline cursor-pointer"
                >
                  What is this?
                </a>
              </label>
              <input
                type="text"
                name="irdai_number"
                value={formdata.irdai_number}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    irdai_number: e.target.value,
                  }))
                }
                placeholder="CM123456789"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito focus:border-blue-500 focus:outline-none transition-all"
                required
              />
              {errors.irdai_number && (
                <p className="text-red-500 text-xs">{errors.irdai_number}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-poppins flex items-center gap-1 text-[#111827] text-sm font-semibold leading-normal">
                Profession
              </label>
              <input
                type="text"
                value={formdata.profession}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    profession: e.target.value,
                  }))
                }
                placeholder="Insurance Advisor"
                className="w-full rounded-lg border border-[#DBE1E0] bg-[#FAFCFB] py-3 md:py-[13px] px-4 sm:px-5 text-sm md:text-base font-nunito focus:border-blue-500 focus:outline-none transition-all"
              />
            </div>
          </div>
        </div>
      )}

      {/* stage - 3 */}
      {loading ? (
        <div className="py-4 md:py-[35px] px-4 md:pl-[40px] md:pr-[35px] rounded-2xl bg-white shadow-sm">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center gap-2 mb-6">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-5 w-40" />
            </div>
            <Skeleton className="h-4 w-72 md:ml-2" />
          </div>

          {/* Rows */}
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4, 5, 6].map((_, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-gray-200 bg-gray-100"
              >
                {/* Left side */}
                <div className="flex items-center gap-4 w-full">
                  <Skeleton className="h-5 w-5 rounded-full" />

                  <div className="flex flex-col gap-2 w-full">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                  <Skeleton className="h-4 w-14" /> {/* "Public" */}
                  <Skeleton className="h-6 w-10 rounded-full" /> {/* toggle */}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="py-4 md:py-[35px] px-4 md:pl-[40px] md:pr-[35px] rounded-2xl bg-white shadow-sm">
          <span className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 mb-4 md:mb-[24px] text-gray-500 text-xs md:text-sm font-bold font-nunito">
            <p className="text-sm md:text-[14px] font-bold font-poppins text-[#111827] flex items-center gap-2">
              <FaLock className="shrink-0 text-[14px] md:text-[16px]" />
              Section Visibility
            </p>
            - Control what clients see on your public profile
          </span>
          <div className="flex flex-col justify-between gap-3 md:gap-[16px] bg-white">
            {/* 1st */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <div className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full">
                <FaFolder className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <div className="flex flex-col gap-1">
                  <p className="text-[13px] md:text-[14px] font-semibold text-[#111827]">
                    Professional Journey
                  </p>
                  <p className="text-[12px] md:text-[14px] text-[#374151] font-nunito leading-[16px]">
                    Work history and career timeline
                  </p>
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center justify-between sm:justify-start gap-3 md:gap-[23px] w-full sm:w-auto">
                <p className="text-xs md:text-[14px] font-semibold text-[#0D6060] whitespace-nowrap">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isJourney}
                  setIsOn={() => setIsJourney(!isJourney)}
                />
              </div>
            </div>
            {/* 2ND */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <div className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full">
                <IoShieldHalfOutline className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <div className="flex flex-col gap-1">
                  <p className="text-[13px] md:text-[14px] font-semibold text-[#111827]">
                    Services
                  </p>
                  <p className="text-[12px] md:text-[14px] text-[#374151] font-nunito leading-[16px]">
                    Life & Health insurance offerings
                  </p>
                </div>
              </div>

              {/* RIGHT SIDE */}
              <div className="flex items-center justify-between sm:justify-start gap-3 md:gap-[23px] w-full sm:w-auto">
                <p className="text-xs md:text-[14px] font-semibold text-[#0D6060] whitespace-nowrap">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isService}
                  setIsOn={() => setIsService(!isService)}
                />
              </div>
            </div>
            {/* 3rd */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <span className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full md:w-auto">
                <FaTrophy className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <span className="flex flex-col gap-1 md:gap-2">
                  <p className="text-[13px] md:text-[14px] font-semibold text-[#111827]">
                    Achievements
                  </p>

                  <p className="text-[12px] md:text-[14px] leading-[16px] text-[#374151] font-nunito">
                    MDRT, awards & milestones
                  </p>
                </span>
              </span>

              {/* RIGHT SIDE */}
              <span className="flex items-center justify-between sm:justify-start gap-3 md:gap-[23px] w-full md:w-auto">
                <p className="text-xs md:text-[14px] font-semibold text-[#0D6060] font-poppins">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isAchievement}
                  setIsOn={() => setIsAchievement(!isAchievement)}
                />
              </span>
            </div>
            {/* 4th */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <span className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full md:w-auto">
                <TfiGallery className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <span className="flex flex-col gap-1 md:gap-2">
                  <p className="text-[13px] md:text-[14px] font-semibold text-[#111827]">
                    Gallery
                  </p>

                  <p className="text-[12px] md:text-[14px] leading-[16px] text-[#374151] font-nunito">
                    Photos & event images
                  </p>
                </span>
              </span>

              {/* RIGHT SIDE */}
              <span className="flex items-center justify-between sm:justify-start gap-3 md:gap-[23px] w-full md:w-auto">
                <p className="text-xs md:text-[14px] font-semibold text-[#0D6060] font-poppins">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isGallery}
                  setIsOn={() => setIsGallery(!isGallery)}
                />
              </span>
            </div>
            {/* 5th */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <span className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full md:w-auto">
                <IoMdChatboxes className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <span className="flex flex-col gap-1 md:gap-2">
                  <p className="text-[13px] md:text-[14px] font-semibold leading-normal text-[var(--headings-important-text,#111827)]">
                    Testimonials
                  </p>

                  <p className="text-[12px] md:text-[14px] leading-[16px] text-[var(--Body-content,#374151)] font-nunito">
                    Client reviews & ratings
                  </p>
                </span>
              </span>

              {/* RIGHT SIDE */}
              <span className="flex items-center justify-between sm:justify-start gap-3 md:gap-[23px] w-full md:w-auto">
                <p className="text-xs md:text-[14px] font-semibold leading-normal text-[#0D6060] font-poppins">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isTestimonial}
                  setIsOn={() => setIsTestimonial(!isTestimonial)}
                />
              </span>
            </div>
            {/* 6th */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0 px-4 md:px-10 py-3 md:py-[14px] rounded-lg border border-[#DBE1E0] bg-[#F0F8F8] active:scale-[0.98] transition-transform">
              {/* LEFT SIDE */}
              <span className="flex items-start sm:items-center gap-3 md:gap-[23px] w-full md:w-auto">
                <CiGlobe className="text-[15px] md:text-base shrink-0 mt-0.5 sm:mt-0" />

                <span className="flex flex-col gap-1 md:gap-2">
                  <p className="text-[13px] md:text-[14px] font-semibold leading-normal text-[var(--headings-important-text,#111827)]">
                    Public Profile
                  </p>

                  <p className="text-[12px] md:text-[14px] leading-[16px] text-[var(--Body-content,#374151)] font-nunito">
                    Anyone with the link can view your profile
                  </p>
                </span>
              </span>

              {/* RIGHT SIDE */}
              <span className="flex items-center justify-between md:justify-start gap-3 md:gap-[23px] w-full md:w-auto">
                <p className="text-xs md:text-[14px] font-semibold leading-normal text-[#0D6060] font-poppins">
                  Public
                </p>

                <Toggle
                  onColor="bg-[#0A4A4A]"
                  offColor="bg-gray-400"
                  isOn={isProfile}
                  setIsOn={() => setIsProfile(!isProfile)}
                />
              </span>
            </div>
          </div>
        </div>
      )}
      {/* stage-4 */}
      {loading ? (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-0 px-4 md:px-6 py-4 md:py-[26px] bg-white">
          {/* Text */}
          <Skeleton className="h-4 w-48" />

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 md:gap-4">
            <Skeleton className="h-[40px] w-full md:w-[150px] rounded-lg" />
            <Skeleton className="h-[40px] w-full md:w-[150px] rounded-lg" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-0 px-4 md:px-6 py-4 md:py-[26px] rounded-2xl bg-white">
          <p className="text-gray-500 text-[11px] md:text-[14px] font-normal leading-normal font-nunito">
            Make Changes Above To Save
          </p>
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 md:gap-4">
            {/* Preview Button */}
            <button className="w-full md:w-auto px-4 py-[8px] lg:px-[22px] lg:py-[14px] flex items-center justify-center gap-2 text-[11px] md:text-[12px] rounded-lg text-teal-950 font-semibold leading-normal font-poppins border border-[#D8D8D8] cursor-pointer">
              <FiEye className="shrink-0 text-[14px] md:text-[16px]" />
              <span className="whitespace-nowrap">Preview Profile</span>
            </button>

            {/* Save Button */}
            <button
              className="w-full md:w-auto px-4 py-[8px] lg:px-[22px] lg:py-[14px] flex items-center justify-center gap-2 text-[11px] md:text-[12px] font-semibold font-poppins rounded-lg bg-[#0A4A4A] text-[#F8F6F1] cursor-pointer"
              onClick={() => handleSave()}
            >
              <FiEye className="shrink-0 text-[14px] md:text-[16px]" />
              <span className="whitespace-nowrap">Save changes</span>
            </button>
          </div>
        </div>
      )}

      {isUpload && (
        <div className="fixed inset-0 z-200 flex items-start sm:items-center justify-center p-3 sm:p-4">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={closeSelfieModal}
          />

          {/* MODAL */}
          <div className="relative mt-6 sm:mt-0 w-full max-w-[460px] max-h-[calc(100vh-1.5rem)] sm:max-h-[min(720px,calc(100vh-2rem))] overflow-hidden rounded-[20px] bg-white shadow-xl animate-fadeIn">
            {/* HEADER */}
            <div className="px-4 sm:px-6 md:px-[30px] py-4 sm:pt-[20px] sm:pb-[10px] flex items-center justify-between gap-3 border-b">
              <span className="flex gap-[11px] items-center font-semibold text-sm sm:text-base">
                <FaCamera />
                Update Profile Photo
              </span>
              <button
                type="button"
                onClick={closeSelfieModal}
                className="shrink-0 rounded-full p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <MdClose />
              </button>
            </div>

            {/* BODY */}
            <div className="mt-4 sm:mt-5 flex max-h-[calc(100vh-7rem)] sm:max-h-[600px] flex-col gap-4 overflow-y-auto px-4 sm:px-6 md:px-[35px] pb-5 sm:pb-6">
              <p className="text-[#6B7280] text-sm leading-6">
                A clear selfie builds trust with clients. Choose how to update
                your photo.
              </p>

              {/* OPTIONS */}
              <div className="flex flex-col gap-3">
                {/* Take Selfie */}
                <button
                  type="button"
                  onClick={startCamera}
                  className="flex items-start sm:items-center gap-4 px-4 py-3 rounded-lg text-left hover:bg-gray-100 cursor-pointer"
                >
                  <FaCamera className="mt-1 shrink-0 sm:mt-0" />
                  <div className="min-w-0">
                    <p className="text-[#111827] font-medium">Take a Selfie</p>
                    <p className="text-[#6B7280] text-sm leading-5">
                      Use camera for a live photo
                    </p>
                  </div>
                </button>

                {/* Hidden Input */}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  ref={uploadInputRef}
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (!selected) return;

                    if (selected.size > 5 * 1024 * 1024) {
                      toast.error("File size must be less than 5MB");
                      return;
                    }

                    stopCamera();
                    updatePreviewFile(selected);
                  }}
                />

                {/* Upload Button */}
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="flex items-start sm:items-center gap-4 px-4 py-3 rounded-lg text-left hover:bg-gray-100 cursor-pointer"
                >
                  <FaFile className="mt-1 shrink-0 sm:mt-0" />
                  <div className="min-w-0">
                    <p className="text-[#111827] font-medium">
                      Upload from Gallery
                    </p>
                    <p className="text-[#6B7280] text-sm">JPG, PNG • Max 5MB</p>
                  </div>
                </button>
              </div>

              {/* TIP */}
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl border border-[#ECE4C8] bg-[#FDF9ED]">
                <FaLightbulb className="mt-0.5 shrink-0" />
                <p className="text-[#D97706] text-xs font-semibold leading-5">
                  A professional photo increases client trust by up to 40%.
                </p>
              </div>

              {/* CAMERA */}
              {isCameraOpen && (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] p-3 sm:p-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full max-h-[320px] rounded-lg object-cover"
                  />
                  {!isCameraReady && (
                    <p className="text-sm text-slate-500">
                      Starting camera...
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={capturePhoto}
                    disabled={!isCameraReady}
                    className="w-full sm:w-auto rounded-lg bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  >
                    Capture
                  </button>
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              )}

              {/* PREVIEW */}
              {preview && (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] p-4">
                  <img
                    src={preview}
                    alt="preview"
                    className="h-28 w-28 sm:h-32 sm:w-32 rounded-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updatePreviewFile(null);
                    }}
                    className="text-red-500 text-sm cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* SAVE BUTTON */}
              {file && (
                <button
                  type="button"
                  onClick={uploadImage}
                  disabled={isSelfieUploading}
                  className="w-full rounded-lg bg-green-600 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {isSelfieUploading ? "Saving..." : "Save Photo"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default page;
