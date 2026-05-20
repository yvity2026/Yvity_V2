"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Calendar,
  ChevronDown,
  Camera,
  X, // 1. Added X to the lucide-react import
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { registerUser } from "@/lib/api/auth/register";
import { checkRegistrationAvailability } from "@/lib/api/auth/checkRegistrationAvailability";
import { sendOtp } from "@/lib/api/auth/sendOtp";
import { verifyOtp } from "@/lib/api/auth/verifyOtp";
import { sendEmailOtp } from "@/lib/api/auth/sendEmailOtp";
import { verifyEmailOtp } from "@/lib/api/auth/verifyEmailOtp";
import { createFreshDeviceToken } from "@/lib/deviceToken";
import { generateAuthCode } from "@/lib/auth/code";

// Zod Validation Schema
const registrationSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z
    .string()
    .regex(
      /^[6-9]\d{9}$/,
      "Enter a valid 10-digit phone number starting with 6-9",
    ),
  phoneOtp: z
    .string()
    .length(6, "6-digit OTP required")
    .optional()
    .or(z.literal("")),
  dob: z.string().min(1, "Date of birth is required").refine((val) => {
    const dob = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age >= 18;
  }, "You must be at least 18 years old"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Enter a valid email address"),
  city: z.string().min(1, "City is required"),
  profession: z.string().min(1, "Profession is required"),
  emailOtp: z
    .string()
    .length(6, "6-digit OTP required")
    .optional()
    .or(z.literal("")),
});

const isValidIndianPhone = (value) => /^[6-9]\d{9}$/.test(String(value || ""));
const isValidEmailAddress = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(value || "")
      .trim()
      .toLowerCase(),
  );

const RegistrationModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const [step, setStep] = useState(1);
  const [isSendingPhoneOtp, setIsSendingPhoneOtp] = useState(false);
  const [isResendingPhoneOtp, setIsResendingPhoneOtp] = useState(false);
  const [isVerifyingPhoneOtp, setIsVerifyingPhoneOtp] = useState(false);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isResendingEmailOtp, setIsResendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [multipleFacesDetected, setMultipleFacesDetected] = useState(false);
  const [sideViewDetected, setSideViewDetected] = useState(false);
  const [eyesClosedDetected, setEyesClosedDetected] = useState(false);
  const [maskDetected, setMaskDetected] = useState(false);
  const [isFaceModelLoading, setIsFaceModelLoading] = useState(false);
  const [isFaceModelReady, setIsFaceModelReady] = useState(false);
  const [faceModelError, setFaceModelError] = useState("");
  // Local array states purely for UI interaction (focus, paste, backspace)
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", "", "", ""]);
  const phoneOtpRefs = useRef([]);
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]); // Email OTP
  const otpRefs = useRef([]);
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [doesPhoneExist, setDoesPhoneExist] = useState(false);
  const [doesEmailExist, setDoesEmailExist] = useState(false);
  const contentRef = useRef(null);
  const lastPhoneExistToastRef = useRef("");
  const lastEmailExistToastRef = useRef("");

  // Selfie simulation state
  const [selfieState, setSelfieState] = useState("instructions"); // 'instructions', 'capture', 'capturing', 'uploading', 'success'
  const [selfieUrl, setSelfieUrl] = useState("");
  const [captureProgress, setCaptureProgress] = useState(0);
  const [isSubmittingRegistration, setIsSubmittingRegistration] =
    useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const modelRef = useRef(null);
  const modelLoadPromiseRef = useRef(null);
  const authDeviceTokenRef = useRef("");
  const isModelLoadingRef = useRef(false);
  const animationFrameRef = useRef(null);

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      phoneOtp: "",
      dob: "",
      gender: "",
      email: "",
      city: "",
      profession: "",
      emailOtp: "",
    },
    mode: "onChange",
  });

  const phoneValue = watch("phone") || "";
  const emailValue = watch("email") || "";

  const resetEmailVerificationState = () => {
    setOtp(["", "", "", "", "", ""]);
    setValue("emailOtp", "", { shouldValidate: false });
    setIsEmailOtpSent(false);
    setIsEmailVerified(false);
  };

  async function loadFaceDetectionModel() {
    if (modelRef.current) {
      setIsFaceModelReady(true);
      setFaceModelError("");
      return true;
    }

    if (modelLoadPromiseRef.current) {
      return modelLoadPromiseRef.current;
    }

    isModelLoadingRef.current = true;
    setIsFaceModelLoading(true);
    setFaceModelError("");

    modelLoadPromiseRef.current = (async () => {
      try {
        const [tf, faceLandmarksDetection] = await Promise.all([
          import("@tensorflow/tfjs"),
          import("@tensorflow-models/face-landmarks-detection"),
        ]);

        await tf.ready();

        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const loadedModel = await faceLandmarksDetection.createDetector(model, {
          runtime: "tfjs",
          refineLandmarks: true,
          maxFaces: 5,
        });

        modelRef.current = loadedModel;
        setIsFaceModelReady(true);
        setFaceModelError("");
        return true;
      } catch (err) {
        console.error("Failed to load face detection model:", err);
        setIsFaceModelReady(false);
        setFaceModelError(
          "Face detection is still loading. Refresh the page if it does not start.",
        );
        return false;
      } finally {
        isModelLoadingRef.current = false;
        setIsFaceModelLoading(false);
        modelLoadPromiseRef.current = null;
      }
    })();

    return modelLoadPromiseRef.current;
  }

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIsSendingPhoneOtp(false);
      setIsResendingPhoneOtp(false);
      setIsVerifyingPhoneOtp(false);
      setIsResendingEmailOtp(false);
      reset(); // Reset form state
      setPhoneOtp(["", "", "", "", "", ""]);
      setIsPhoneOtpSent(false);
      setIsPhoneVerified(false);
      setOtp(["", "", "", "", "", ""]);
      setIsSendingEmailOtp(false);
      setIsVerifyingEmailOtp(false);
      setIsEmailOtpSent(false);
      setIsEmailVerified(false);
      setDoesPhoneExist(false);
      setDoesEmailExist(false);
      setMultipleFacesDetected(false);
      setSideViewDetected(false);
      setEyesClosedDetected(false);
      setMaskDetected(false);
      lastPhoneExistToastRef.current = "";
      lastEmailExistToastRef.current = "";
      setSelfieState("instructions");
      setSelfieUrl("");
      setCaptureProgress(0);
      setIsSubmittingRegistration(false);
      authDeviceTokenRef.current = "";
      stopCamera();
    }
  }, [isOpen, reset]);

  useEffect(() => {
    // cleanup camera on unmount
    return () => {
      stopCamera();
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [step]);

  useEffect(() => {
    if (isOpen && step === 4) {
      void loadFaceDetectionModel();
    }
  }, [isOpen, step]);

  useEffect(() => {
    let isCapturing = true;

    if (selfieState === "capturing" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;

      const checkFace = async () => {
        if (!isCapturing) return;

        // Ensure video has loaded enough to be readable and model exists
        if (
          videoRef.current &&
          videoRef.current.readyState === 4 &&
          videoRef.current.videoWidth > 0 &&
          modelRef.current
        ) {
          try {
            // Ensure HTML video element has width/height attributes for tfjs
            if (!videoRef.current.width) {
              videoRef.current.width = videoRef.current.videoWidth;
              videoRef.current.height = videoRef.current.videoHeight;
            }

            const predictions = await modelRef.current.estimateFaces(
              videoRef.current,
              { flipHorizontal: false },
            );

            if (predictions.length > 1) {
              // Block: multiple people detected
              setMultipleFacesDetected(true);
              setSideViewDetected(false);
              setEyesClosedDetected(false);
              setMaskDetected(false);
              setCaptureProgress(0);
            } else if (predictions.length === 1) {
              setMultipleFacesDetected(false);
              const face = predictions[0];
              const keypoints = face.keypoints;

              if (keypoints && keypoints.length >= 468) {
                const getDistance = (p1, p2) =>
                  Math.hypot(p1.x - p2.x, p1.y - p2.y);

                // 1. Check Side View
                const nose = keypoints[1];
                const leftCheek = keypoints[234];
                const rightCheek = keypoints[454];
                const dLeft = getDistance(nose, leftCheek);
                const dRight = getDistance(nose, rightCheek);
                const ratio = Math.max(dLeft, dRight) / Math.min(dLeft, dRight);
                const isSideView = ratio > 3.0; // relaxed from 2.2
                setSideViewDetected(isSideView);

                // 2. Check Eyes Closed
                const leftEyeVertical = getDistance(
                  keypoints[159],
                  keypoints[145],
                );
                const leftEyeHorizontal = getDistance(
                  keypoints[33],
                  keypoints[133],
                );
                const leftEAR = leftEyeVertical / (leftEyeHorizontal || 1);

                const rightEyeVertical = getDistance(
                  keypoints[386],
                  keypoints[374],
                );
                const rightEyeHorizontal = getDistance(
                  keypoints[362],
                  keypoints[263],
                );
                const rightEAR = rightEyeVertical / (rightEyeHorizontal || 1);

                const isEyesClosed = leftEAR < 0.12 || rightEAR < 0.12; // relaxed from 0.20
                setEyesClosedDetected(isEyesClosed);

                // 3. Mask / Face Covering Detection
                const mouthWidth = getDistance(keypoints[78], keypoints[308]);
                const eyeDistance = getDistance(keypoints[33], keypoints[263]);
                const mouthEyeRatio = mouthWidth / (eyeDistance || 1);

                const upperNoseLength = getDistance(
                  keypoints[168],
                  keypoints[1],
                );
                const lowerNoseToChin = getDistance(
                  keypoints[1],
                  keypoints[152],
                );
                const noseChinRatio = lowerNoseToChin / (upperNoseLength || 1);

                const jawWidth = getDistance(keypoints[132], keypoints[361]);
                const jawEyeRatio = jawWidth / (eyeDistance || 1);

                // A normal face falls within these proportional bounds.
                // Masks distort the hallucinated landmarks significantly.
                const isMouthDistorted =
                  mouthEyeRatio < 0.33 || mouthEyeRatio > 0.7;
                const isLowerFaceDistorted =
                  noseChinRatio < 1.0 || noseChinRatio > 2.4;
                const isJawDistorted = jawEyeRatio < 1.0 || jawEyeRatio > 1.75;

                // 4. Pixel Color Occlusion Detection (Blocks masks and phones that bypass geometry)
                let isColorOccluded = false;
                if (canvasRef.current && videoRef.current) {
                  const canvas = canvasRef.current;
                  if (
                    canvas.width === 0 ||
                    canvas.width !== videoRef.current.videoWidth
                  ) {
                    canvas.width = videoRef.current.videoWidth;
                    canvas.height = videoRef.current.videoHeight;
                  }

                  // Use willReadFrequently to optimize for repeated getImageData calls
                  const ctx = canvas.getContext("2d", {
                    willReadFrequently: true,
                  });
                  ctx.drawImage(
                    videoRef.current,
                    0,
                    0,
                    canvas.width,
                    canvas.height,
                  );
                  const imgData = ctx.getImageData(
                    0,
                    0,
                    canvas.width,
                    canvas.height,
                  ).data;

                  const getPixel = (kp) => {
                    const x = Math.max(
                      0,
                      Math.min(canvas.width - 1, Math.floor(kp.x)),
                    );
                    const y = Math.max(
                      0,
                      Math.min(canvas.height - 1, Math.floor(kp.y)),
                    );
                    const idx = (y * canvas.width + x) * 4;
                    return [imgData[idx], imgData[idx + 1], imgData[idx + 2]];
                  };

                  const colorDist = (c1, c2) =>
                    Math.sqrt(
                      Math.pow(c1[0] - c2[0], 2) +
                        Math.pow(c1[1] - c2[1], 2) +
                        Math.pow(c1[2] - c2[2], 2),
                    );

                  const cForehead = getPixel(keypoints[10]);
                  const cNose = getPixel(keypoints[1]);
                  const cChin = getPixel(keypoints[152]);
                  const cLeftMouth = getPixel(keypoints[61]);
                  const cRightMouth = getPixel(keypoints[291]);

                  // Test A: Skin Color Hue & Abnormal Brightness (Catches textured/crumpled masks)
                  const isSkinColor = (c) => {
                    // Dark pixels (beards/shadows) or blown-out highlights lack reliable hue
                    if (
                      (c[0] < 50 && c[1] < 50 && c[2] < 50) ||
                      (c[0] > 245 && c[1] > 245 && c[2] > 245)
                    )
                      return true;

                    // Universal skin rule: Under white/natural light, human skin is reddish/warm.
                    // R must be the dominant channel. We use +5 to strictly reject neutral greys/whites (like a white mask).
                    if (c[0] < c[1] + 5 || c[0] < c[2] + 5) return false;

                    return true;
                  };

                  if (isSkinColor(cForehead)) {
                    // If forehead is normal skin, but lower face points are non-skin (e.g. white/blue cloth)
                    if (
                      !isSkinColor(cNose) ||
                      !isSkinColor(cChin) ||
                      !isSkinColor(cLeftMouth) ||
                      !isSkinColor(cRightMouth)
                    ) {
                      isColorOccluded = true;
                    }
                  }

                  // If lower face is unnaturally brighter than upper face (e.g. lit white mask mimicking skin hue)
                  const brightF = cForehead[0] + cForehead[1] + cForehead[2];
                  const brightC = cChin[0] + cChin[1] + cChin[2];
                  const brightLM =
                    cLeftMouth[0] + cLeftMouth[1] + cLeftMouth[2];
                  const brightRM =
                    cRightMouth[0] + cRightMouth[1] + cRightMouth[2];

                  // Relaxed to 200 to allow for harsh natural lighting/shadows on real faces, while still catching bright masks
                  if (
                    brightC > brightF + 200 ||
                    brightLM > brightF + 200 ||
                    brightRM > brightF + 200
                  ) {
                    isColorOccluded = true;
                  }

                  // Test B: Solid color blocks (Textureless flat objects like flat masks or phones)
                  const getGroupMaxDist = (points) => {
                    const colors = points.map((idx) =>
                      getPixel(keypoints[idx]),
                    );
                    let maxD = 0;
                    for (let i = 0; i < colors.length; i++) {
                      for (let j = i + 1; j < colors.length; j++) {
                        const d = colorDist(colors[i], colors[j]);
                        if (d > maxD) maxD = d;
                      }
                    }
                    return maxD;
                  };

                  // 1. Mouth block (Masks cover lips uniformly with flat fabric)
                  // Points: inner upper lip, inner lower lip, left corner, right corner, outer upper, outer lower
                  if (getGroupMaxDist([13, 14, 61, 291, 0, 17]) < 16)
                    isColorOccluded = true;

                  // 2. Right side block (Phone covering right half of face)
                  // Points: right cheek, right eye outer, right mouth corner
                  if (getGroupMaxDist([454, 263, 308]) < 12)
                    isColorOccluded = true;

                  // 3. Left side block (Phone covering left half of face)
                  // Points: left cheek, left eye outer, left mouth corner
                  if (getGroupMaxDist([234, 33, 61]) < 12)
                    isColorOccluded = true;
                }

                const isMaskDetected =
                  isMouthDistorted ||
                  isLowerFaceDistorted ||
                  isJawDistorted ||
                  isColorOccluded;
                setMaskDetected(isMaskDetected);

                if (isSideView || isEyesClosed || isMaskDetected) {
                  setCaptureProgress(0);
                } else {
                  setCaptureProgress((prev) => {
                    const newProgress = Math.min(prev + 3, 100);
                    if (newProgress >= 100 && isCapturing) {
                      isCapturing = false;
                      setTimeout(() => {
                        captureImageAndUpload();
                      }, 1000);
                    }
                    return newProgress;
                  });
                }
              }
            } else {
              // No face detected — reset
              setMultipleFacesDetected(false);
              setSideViewDetected(false);
              setEyesClosedDetected(false);
              setMaskDetected(false);
              setCaptureProgress(0);
            }
          } catch (e) {
            console.error("Frame read error:", e);
          }
        }

        if (isCapturing) {
          animationFrameRef.current = requestAnimationFrame(checkFace);
        }
      };

      checkFace();
    }

    return () => {
      isCapturing = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [selfieState]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "auto";
      return undefined;
    }
    // Lock background scroll while the modal is visible.
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const startCamera = async () => {
    try {
      const modelLoaded = await loadFaceDetectionModel();

      if (!modelLoaded) {
        toast.error("Face detection is still loading. Please try again.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCaptureProgress(0);
      setMultipleFacesDetected(false);
      setSelfieState("capturing");
      toast.success("Camera initialized");
    } catch (err) {
      toast.error("Could not access camera for liveness check");
      setSelfieState("instructions");
    }
  };

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function captureImageAndUpload() {
    if (!videoRef.current || !canvasRef.current) return;

    // Ensure video has loaded properties
    const video = videoRef.current;
    if (!video.videoWidth) {
      setTimeout(captureImageAndUpload, 100);
      return;
    }

    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    // Draw the image onto canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Data = canvas.toDataURL("image/png");

    stopCamera();
    setSelfieState("uploading");

    try {
      const res = await fetch("/api/auth/upload-selfie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Data, mobile: phoneValue }),
      });
      const data = await res.json();

      if (res.ok && data.url) {
        setSelfieUrl(data.url);
        setSelfieState("success");
        toast.success("Identity verification complete");
      } else {
        toast.error(data.error || "Failed to upload selfie");
        setSelfieState("instructions");
      }
    } catch (err) {
      toast.error("Network error during upload");
      setSelfieState("instructions");
    }
  }

  // Custom handlers to sync local UI logic with React Hook Form
  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, "").replace(/^[0-5]+/, "");

    if (val.length <= 10) {
      if (val !== phoneValue) {
        setPhoneOtp(["", "", "", "", "", ""]);
        setIsPhoneOtpSent(false);
        setIsPhoneVerified(false);
        setDoesPhoneExist(false);
        setValue("phoneOtp", "", { shouldValidate: false });
        if (
          lastPhoneExistToastRef.current &&
          lastPhoneExistToastRef.current !== val
        ) {
          lastPhoneExistToastRef.current = "";
        }
      }

      setValue("phone", val, { shouldValidate: true });
    }
  };

  const checkPhoneExists = async (value = phoneValue, showToast = true) => {
    if (!isValidIndianPhone(value)) {
      setDoesPhoneExist(false);
      return { phoneExists: false };
    }

    const result = await checkRegistrationAvailability({ phone: value });
    if (result.error) {
      return result;
    }

    const phoneExists = Boolean(result.phoneExists);
    setDoesPhoneExist(phoneExists);

    if (phoneExists && showToast && lastPhoneExistToastRef.current !== value) {
      toast.error("Phone number already exists");
      lastPhoneExistToastRef.current = value;
    }

    if (!phoneExists && lastPhoneExistToastRef.current === value) {
      lastPhoneExistToastRef.current = "";
    }

    return { phoneExists };
  };

  const checkEmailExists = async (value = emailValue, showToast = true) => {
    const normalizedEmail = String(value || "")
      .trim()
      .toLowerCase();

    if (!isValidEmailAddress(normalizedEmail)) {
      setDoesEmailExist(false);
      return { emailExists: false };
    }

    const result = await checkRegistrationAvailability({
      email: normalizedEmail,
    });
    if (result.error) {
      return result;
    }

    const emailExists = Boolean(result.emailExists);
    setDoesEmailExist(emailExists);

    if (
      emailExists &&
      showToast &&
      lastEmailExistToastRef.current !== normalizedEmail
    ) {
      toast.error("Email address already exists");
      lastEmailExistToastRef.current = normalizedEmail;
    }

    if (!emailExists && lastEmailExistToastRef.current === normalizedEmail) {
      lastEmailExistToastRef.current = "";
    }

    return { emailExists };
  };

  const handlePhoneOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;

    const newPhoneOtp = [...phoneOtp];
    newPhoneOtp[index] = value;
    setPhoneOtp(newPhoneOtp);
    setValue("phoneOtp", newPhoneOtp.join(""), { shouldValidate: true });

    if (value && index < phoneOtp.length - 1) {
      phoneOtpRefs.current[index + 1]?.focus();
    }
  };

  const handlePhoneOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !phoneOtp[index] && index > 0) {
      phoneOtpRefs.current[index - 1]?.focus();
    }
  };

  const handlePhonePaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return;
    e.preventDefault();

    const newOtp = pasteData.split("");
    setPhoneOtp(newOtp);
    setValue("phoneOtp", pasteData, { shouldValidate: true });

    setTimeout(() => {
      phoneOtpRefs.current[5]?.focus();
    }, 0);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setValue("emailOtp", newOtp.join(""), { shouldValidate: true });

    // Auto focus next
    if (value && index < otp.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleEmailPaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{6}$/.test(pasteData)) return;
    e.preventDefault();

    const newOtp = pasteData.split("");
    setOtp(newOtp);
    setValue("emailOtp", pasteData, { shouldValidate: true });

    // Focus last input
    setTimeout(() => {
      otpRefs.current[5]?.focus();
    }, 0);
  };

  const onSubmit = async (data) => {
    if (step === 4 && !selfieUrl) {
      toast.error("Selfie is required to complete registration");
      return;
    }

    if (!authDeviceTokenRef.current) {
      authDeviceTokenRef.current = createFreshDeviceToken();
    }

    // append selfie Url to data
    const finalData = {
      ...data,
      selfieUrl,
      deviceToken: authDeviceTokenRef.current,
    };

    setIsSubmittingRegistration(true);

    try {
      const result = await registerUser(finalData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (typeof window !== "undefined" && result.userId) {
        window.sessionStorage.setItem("yvity_user_id", result.userId);
        document.cookie = `yvity_user_id=${encodeURIComponent(
          result.userId,
        )}; path=/; Max-Age=${30 * 24 * 60 * 60}; SameSite=Lax`;
        const code = generateAuthCode(result.userId);
        window.location.assign(`/api/auth/validate?code=${encodeURIComponent(code)}`);
      }

      toast.success("Account created successfully!");
    } finally {
      setIsSubmittingRegistration(false);
    }
  };

  // Helper for progress bar
  const getStepStatus = (stepNum) => {
    if (step > stepNum) return "completed";
    if (step === stepNum) return "active";
    if (step === 4 && selfieState === "success") return "completed"; // Final state
    return "inactive";
  };

  const StepIndicator = ({ num, status }) => {
    if (status === "completed" || (step === 4 && selfieState === "success")) {
      return (
        <div className="w-8 h-8 rounded-full bg-[#0D6060] flex items-center justify-center text-white z-10 shrink-0">
          <Check size={16} strokeWidth={3} />
        </div>
      );
    }
    if (status === "active") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#fceec9] flex items-center justify-center z-10 shrink-0 border border-white">
          <div className="w-6 h-6 rounded-full bg-[#F49F0F] flex items-center justify-center text-white text-sm font-bold shadow-sm">
            {num}
          </div>
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-[#F2F0E9] text-gray-500 font-semibold text-sm flex items-center justify-center z-10 shrink-0">
        {num}
      </div>
    );
  };

  const maxDate = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-6  md:p-4 font-poppins">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-[500px] bg-white rounded-3xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh] md:max-h-[95vh]"
        style={{
          boxShadow: "0 0 8px 2px rgba(245, 158, 11, 0.25)",
        }}
      >
        <div
          className="absolute inset-0 cursor-pointer -z-10"
          onClick={onClose}
        />

        {/* 2. Added Top Left 'X' Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 z-10 text-white/80 hover:text-white transition-colors cursor-pointer p-1 bg-white/20 rounded-full"
          aria-label="Close modal"
        >
          <X className="text-white hover:text-red-400" />
        </button>

        {/* Header */}
        <div className="bg-[#0f4f4f] px-6 py-4 md:py-8 relative w-full shrink-0 before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:bg-gradient-to-r before:from-[#0A4A4A] before:via-[#F59E0B] before:to-[#0A4A4A]">
          <div className="flex justify-between items-start">
            <div className="text-white ml-6">
              <h2 className="text-[clamp(24px,4vw,32px)] font-semibold tracking-wide leading-tight font-cormorant mt-8 md:mt-4">
                {step === 1 ? "Welcome" : "Create Your Account"}
              </h2>
              <p className="text-[#a0c4c4] text-sm md:text-base mt-1">
                {step === 1
                  ? "Enter your Details"
                  : "One-time setup - takes 2 minutes"}
              </p>
            </div>
            <div className="bg-white p-1 rounded mt-2">
              <Image
                src="/Landing/Navbarlogo.png"
                alt="YVITY Logo"
                width={60}
                height={60}
                loading="eager"
                className="object-contain w-[50px] md:w-[70px] h-auto"
              />
            </div>
          </div>
        </div>

        {/* Form Body container */}
        <div
          ref={contentRef}
          className="px-3 md:px-6 py-6 md:p-8 overflow-y-auto min-h-0 custom-scrollbar flex-1"
        >
          {/* Progress Bar */}
          <div
            className="flex items-center justify-between relative mb-8 px-4"
            style={{ display: step === 1 ? "none" : "flex" }}
          >
            <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[1px] bg-gray-200" />
            <StepIndicator num="1" status={getStepStatus(2)} />
            <StepIndicator num="2" status={getStepStatus(3)} />
            <StepIndicator num="3" status={getStepStatus(4)} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-xs cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <div className="space-y-4 md:space-y-5">
                    <div>
                      <label className="block text-gray-800 font-semibold mb-2  text-xs">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("fullName")}
                        placeholder="e.g. Krishna Mohan Noti"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-[8px] px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors text-xs"
                      />
                      {errors.fullName && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2  text-xs">
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <div className="flex bg-[#fcfbf9] rounded-[8px] overflow-hidden border border-gray-200 focus-within:border-[#0f4f4f] transition-colors">
                        <span className="flex items-center justify-center px-4 font-semibold text-[#374151] text-xs">
                          +91
                        </span>
                        <input
                          type="text"
                          value={phoneValue}
                          onChange={handlePhoneChange}
                          onBlur={() => {
                            void checkPhoneExists(phoneValue);
                          }}
                          placeholder="9876543210"
                          className="w-full py-3.5 bg-[#F7F4ED] outline-none text-gray-800 transition-colors text-xs"
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.phone.message}
                        </p>
                      )}
                      <div className="flex justify-end mt-2">
                        <button
                          type="button"
                          onClick={async (event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            if (isSendingPhoneOtp) return;

                            const isPhoneValid = await trigger("phone");
                            if (!isPhoneValid) {
                              toast.error("Enter valid phone number");
                              return;
                            }

                            const availability =
                              await checkPhoneExists(phoneValue);
                            if (availability.error) {
                              toast.error(availability.error);
                              return;
                            }
                            if (availability.phoneExists || doesPhoneExist) {
                              return;
                            }

                            setIsSendingPhoneOtp(true);
                            const result = await sendOtp(
                              phoneValue,
                              "register",
                            );
                            setIsSendingPhoneOtp(false);

                            if (result.error) {
                              toast.error(result.error);
                              return;
                            }

                            toast.success("OTP sent successfully");
                            setIsPhoneOtpSent(true);
                            setIsPhoneVerified(false);
                          }}
                          disabled={isSendingPhoneOtp}
                          className=" font-semibold text-[#0f4f4f] hover:text-[#0a3a3a] disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer text-xs"
                        >
                          {isSendingPhoneOtp ? "Sending..." : "Send OTP"}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isPhoneOtpSent && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="pt-2 overflow-hidden"
                        >
                          <p className="text-[#0f4f4f] flex justify-center font-semibold mb-4 text-sm md:text-base">
                            Enter 6-digit OTP sended to Whatsapp
                          </p>
                          <div className="flex justify-center gap-1.5 md:gap-3">
                            {phoneOtp.map((digit, idx) => (
                              <input
                                key={`phone-otp-${idx}`}
                                ref={(element) => {
                                  phoneOtpRefs.current[idx] = element;
                                }}
                                 type="text"
                                 inputMode="numeric"
                                 pattern="[0-9]*"
                                 autoComplete="one-time-code"
                          
                                className="w-10 h-12 md:w-12 md:h-14 rounded-[10px] border bg-[#fcfbf9] text-center text-[clamp(16px,2.5vw,20px)] font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
                                value={digit}
                                onChange={(e) =>
                                  handlePhoneOtpChange(idx, e.target.value)
                                }
                                onKeyDown={(e) => handlePhoneOtpKeyDown(idx, e)}
                                onPaste={handlePhonePaste}
                                style={{
                                  borderColor: digit ? "#F49F0F" : "#B7B7B7",
                                  boxShadow: digit
                                    ? "0 0 4px 2px rgba(245, 158, 11, 0.25)"
                                    : "none",
                                  background: digit ? "#FFF" : "#F7F4ED",
                                }}
                              />
                            ))}
                          </div>
                          {errors.phoneOtp && (
                            <p className="text-red-500 text-xs mt-2 text-center">
                              {errors.phoneOtp.message}
                            </p>
                          )}
                          <div className="flex justify-end mt-3">
                            <button
                              type="button"
                              onClick={async () => {
                                const isPhoneValid = await trigger("phone");
                                if (!isPhoneValid) {
                                  toast.error("Enter valid phone number");
                                  return;
                                }

                                const availability =
                                  await checkPhoneExists(phoneValue);
                                if (availability.error) {
                                  toast.error(availability.error);
                                  return;
                                }
                                if (
                                  availability.phoneExists ||
                                  doesPhoneExist
                                ) {
                                  return;
                                }

                                setIsResendingPhoneOtp(true);
                                const result = await sendOtp(
                                  phoneValue,
                                  "register",
                                );
                                setIsResendingPhoneOtp(false);

                                if (result.error) {
                                  toast.error(result.error);
                                  return;
                                }

                                setIsPhoneVerified(false);
                                toast.success("OTP resent successfully");
                              }}
                              disabled={isResendingPhoneOtp}
                              className="text-gray-500 text-xs mt-0 md:mt-2 hover:text-[#0A4A4A] font-semibold cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
                            >
                              {isResendingPhoneOtp
                                ? "Resending..."
                                : "Resend OTP"}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="mt-4 md:mt-8">
                    <button
                      type="button"
                      onClick={async (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        if (isVerifyingPhoneOtp || isPhoneVerified) return;

                        const isValid = await trigger(["fullName", "phone"]);
                        if (!isValid || phoneOtp.join("").length !== 6) {
                          toast.error(
                            "Please complete all fields and verify phone",
                          );
                          return;
                        }

                        if (!authDeviceTokenRef.current) {
                          authDeviceTokenRef.current = createFreshDeviceToken();
                        }

                        setIsVerifyingPhoneOtp(true);
                        const result = await verifyOtp(
                          phoneValue,
                          phoneOtp.join(""),
                          authDeviceTokenRef.current,
                          "register",
                        );
                        setIsVerifyingPhoneOtp(false);

                        if (result.error) {
                          toast.error(result.error);
                          return;
                        }

                        if (result.isNewUser === false) {
                          toast.error("Phone number already exists");
                          return;
                        }

                        setIsPhoneVerified(true);
                        toast.success("Phone verified");
                        setStep(2);
                      }}
                      disabled={
                        !isPhoneOtpSent ||
                        phoneOtp.join("").length !== 6 ||
                        isVerifyingPhoneOtp
                      }
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 md:py-4 rounded-[10px] flex items-center justify-center gap-2 transition-colors cursor-pointer text-xs
"
                    >
                      {isVerifyingPhoneOtp ? "Verifying..." : "Verify Identity"}{" "}
                      {!isVerifyingPhoneOtp && <ArrowRight size={18} />}
                    </button>
                  </div>

                  {isPhoneVerified && (
                    <div className="mt-4 rounded-2xl border border-[#cfe6dc] bg-[#f3fbf7] p-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0f4f4f] text-white">
                          <Check size={18} strokeWidth={3} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0f4f4f]">
                            Phone number verified
                          </p>
                          <p className="mt-1 text-sm leading-6 text-[#48615f]">
                            Your mobile number is confirmed. You can continue to
                            the next step now.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 md:mt-6 text-center text-xs text-[#6B7280]">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={onSwitchToLogin}
                      className="font-bold text-[#0f4f4f] hover:underline hover:text-[#0a3a3a] cursor-pointer ml-2 text-xs"
                    >
                      Login
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-xs cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <div className="space-y-4 md:space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-700 font-medium mb-1.5 text-xs">
                          DOB <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <input
                            type="date"
                            max={maxDate}
                            {...register("dob")}
                            className={`
        w-full bg-[#F7F4ED] border-2 rounded-xl px-4 py-3 
        text-slate-700 text-[clamp(13px,1vw,15px)] cursor-pointer
        transition-colors duration-200 ease-in-out
        focus:outline-none focus:border-[#0f4f4f]
        
        /* The Magic Fix for Mobile Overlap */
        [&::-webkit-calendar-picker-indicator]:ml-auto
        [&::-webkit-calendar-picker-indicator]:pl-2
        [&::-webkit-calendar-picker-indicator]:cursor-pointer
        [&::-webkit-datetime-edit]:pr-2

        ${errors.dob ? "border-red-400 focus:border-red-500" : "border-[#0f4f4f]/40 hover:border-gray-400"}
      `}
                          />
                        </div>

                        {/* Error Message */}
                        {errors.dob && (
                          <p className="text-red-500 text-xs mt-1.5 font-medium">
                            {errors.dob.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-slate-700 font-medium mb-1.5 text-xs">
                          Gender <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <select
                            {...register("gender")}
                            className={`
        w-full bg-[#F7F4ED] border-2 rounded-xl px-4 py-3 pr-10 
        text-slate-700 text-[clamp(13px,1vw,15px)] appearance-none cursor-pointer
        transition-colors duration-200 ease-in-out
        focus:outline-none focus:border-[#0f4f4f]
        ${errors.gender ? "border-red-400 focus:border-red-500" : "border-[#0f4f4f]/40 hover:border-gray-400"}
      `}
                          >
                            <option value="" disabled hidden>
                              Select
                            </option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>

                          {/* Chevron Icon positioned to match DOB spacing */}
                          <ChevronDown
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                            size={20}
                            strokeWidth={1.5}
                          />
                        </div>

                        {/* Error Message */}
                        {errors.gender && (
                          <p className="text-red-500 text-xs mt-1.5 font-medium">
                            {errors.gender.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2 text-xs">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("email", {
                          onChange: () => {
                            resetEmailVerificationState();
                            setDoesEmailExist(false);
                            lastEmailExistToastRef.current = "";
                          },
                          onBlur: (event) => {
                            void checkEmailExists(event.target.value);
                          },
                        })}
                        placeholder="you@email.com"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-lg px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors text-xs"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.email.message}
                        </p>
                      )}
                      {!isEmailVerified && (
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={async () => {
                              if (isSendingEmailOtp) return;

                              const isEmailValid = await trigger("email");
                              if (!isEmailValid) {
                                toast.error("Enter a valid email address");
                                return;
                              }

                              const availability =
                                await checkEmailExists(emailValue);
                              if (availability.error) {
                                toast.error(availability.error);
                                return;
                              }
                              if (availability.emailExists || doesEmailExist) {
                                return;
                              }

                              setIsSendingEmailOtp(true);
                              const result = await sendEmailOtp(
                                emailValue,
                                "register",
                              );
                              setIsSendingEmailOtp(false);

                              if (result.error) {
                                toast.error(result.error);
                                return;
                              }

                              setIsEmailOtpSent(true);
                              setIsEmailVerified(false);
                              setOtp(["", "", "", "", "", ""]);
                              setValue("emailOtp", "", {
                                shouldValidate: false,
                              });
                              toast.success("Email OTP sent");
                            }}
                            disabled={isSendingEmailOtp}
                            className="text-sm font-semibold text-[#0f4f4f] hover:text-[#0a3a3a] disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer text-xs"
                          >
                            {isSendingEmailOtp ? "Sending..." : "Send OTP"}
                          </button>
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {isEmailOtpSent && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="overflow-hidden"
                        >
                          {!isEmailVerified && (
                            <>
                              <p className="text-[#0f4f4f] font-semibold mb-4 text-center text-xs">
                                Enter Email OTP
                              </p>
                              <div className="flex justify-center gap-1.5  md:gap-3 w-full">
                                {otp.map((digit, idx) => (
                                  <input
                                    key={`email-otp-${idx}`}
                                    ref={(element) => {
                                      otpRefs.current[idx] = element;
                                    }}
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    autoComplete="one-time-code"
                                    className="w-10 h-12 md:w-12 md:h-14  rounded-[10px] border bg-[#fcfbf9] text-center font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all text-xs"
                                    value={digit}
                                    onChange={(e) =>
                                      handleOtpChange(idx, e.target.value)
                                    }
                                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                    onPaste={handleEmailPaste}
                                    style={{
                                      borderColor: digit
                                        ? "#F49F0F"
                                        : "#B7B7B7",
                                      boxShadow: digit
                                        ? "0 0 4px 2px rgba(245, 158, 11, 0.25)"
                                        : "none",
                                      background: digit ? "#FFF" : "#F7F4ED",
                                    }}
                                  />
                                ))}
                              </div>
                              {errors.emailOtp && (
                                <p className="text-red-500 text-xs mt-2 text-center">
                                  {errors.emailOtp.message}
                                </p>
                              )}

                              <div className="flex items-center justify-between mt-4 gap-3">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (isResendingEmailOtp) return;

                                    const isEmailValid = await trigger("email");
                                    if (!isEmailValid) {
                                      toast.error(
                                        "Enter a valid email address",
                                      );
                                      return;
                                    }

                                    const availability =
                                      await checkEmailExists(emailValue);
                                    if (availability.error) {
                                      toast.error(availability.error);
                                      return;
                                    }
                                    if (
                                      availability.emailExists ||
                                      doesEmailExist
                                    ) {
                                      return;
                                    }

                                    setIsResendingEmailOtp(true);
                                    const result = await sendEmailOtp(
                                      emailValue,
                                      "register",
                                    );
                                    setIsResendingEmailOtp(false);

                                    if (result.error) {
                                      toast.error(result.error);
                                      return;
                                    }

                                    setIsEmailVerified(false);
                                    setOtp(["", "", "", "", "", ""]);
                                    setValue("emailOtp", "", {
                                      shouldValidate: false,
                                    });
                                    toast.success("A new OTP has been sent");
                                  }}
                                  disabled={isResendingEmailOtp}
                                  className="text-gray-500 text-xs mt-0 md:mt-2 hover:text-[#0A4A4A] font-semibold cursor-pointer disabled:text-gray-400 disabled:cursor-not-allowed"
                                >
                                  {isResendingEmailOtp
                                    ? "Resending..."
                                    : "Resend OTP"}
                                </button>

                                <button
                                  type="button"
                                  onClick={async () => {
                                    const isValid = await trigger("emailOtp");
                                    if (!isValid || otp.join("").length !== 6) {
                                      toast.error(
                                        "Enter the 6-digit email OTP",
                                      );
                                      return;
                                    }

                                    setIsVerifyingEmailOtp(true);
                                    const result = await verifyEmailOtp(
                                      emailValue,
                                      otp.join(""),
                                    );
                                    setIsVerifyingEmailOtp(false);

                                    if (result.error) {
                                      toast.error(result.error);
                                      return;
                                    }

                                    setIsEmailVerified(true);
                                    toast.success("Email verified");
                                  }}
                                  disabled={isVerifyingEmailOtp}
                                  className=" font-semibold text-[#0f4f4f] hover:text-[#0a3a3a] disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer text-xs"
                                >
                                  {isVerifyingEmailOtp
                                    ? "Verifying..."
                                    : "Verify OTP"}
                                </button>
                              </div>
                            </>
                          )}

                          {isEmailVerified && (
                            <motion.div
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-4 rounded-2xl border border-[#cfe6dc] bg-[#f3fbf7] p-4"
                            >
                              <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0f4f4f] text-white">
                                  <Check size={18} strokeWidth={3} />
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-[#0f4f4f]">
                                    Email verified
                                  </p>
                                  <p className="mt-1 text-sm leading-6 text-[#48615f]">
                                    Your email is confirmed. You can continue to
                                    the next step now.
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2 text-xs">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("city")}
                        placeholder="e.g. Nellore, Hyderabad, Vijayawada"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors text-xs"
                      />
                      {errors.city && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.city.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2 text-xs">
                        Profession <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("profession")}
                        placeholder="Enter your profession"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors text-xs"
                      />
                      {errors.profession && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.profession.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={async () => {
                        const isValid = await trigger([
                          "dob",
                          "gender",
                          "email",
                          "city",
                          "profession",
                        ]);
                        if (!isValid) {
                          toast.error("Please fill required fields correctly");
                          return;
                        }
                        if (!isEmailVerified) {
                          toast.error("Please verify your email OTP");
                          return;
                        }

                        setStep(4);
                      }}
                      disabled={!isEmailVerified}
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 md:py-4 rounded-[8px] flex items-center justify-center gap-2 transition-colors cursor-pointer text-xs"
                    >
                      Continue <ArrowRight size={18} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  {selfieState === "instructions" && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-xs cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Back
                      </button>

                      <div className="flex justify-center mb-4 md:mb-6">
                        <div className="w-35 h-35 md:w-56 md:h-56 rounded-full bg-[#f4f8f8] border-2 border-dashed border-[#d1e0e0]"></div>
                      </div>

                      <div className="text-center">
                        <h3 className=" font-bold text-gray-900 mb-4 text-xs">
                          Quick Live Identity Check
                        </h3>
                        <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-4 rounded-r-lg mb-8">
                          <p className="text-gray-600 text-xs">
                            Please position your face in the circle. It will
                            turn from red to green when verified.
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 md:mt-4">
                        <button
                          type="button"
                          onClick={() => setSelfieState("capture")}
                          className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-medium py-2 md:py-4 rounded-[8px] flex items-center justify-center gap-2 transition-colors cursor-pointer text-xs"
                        >
                          Start Camera <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  {selfieState === "capture" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelfieState("instructions")}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-xs cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Cancel
                      </button>

                      <div className="text-center mb-6">
                        <p className="font-semibold text-gray-800 text-xs">
                          {isFaceModelReady
                            ? "Camera is ready for liveness check"
                            : isFaceModelLoading
                              ? "Preparing face detection..."
                              : "Camera is ready to start"}
                        </p>
                        {faceModelError ? (
                          <p className="mt-2 text-xs text-red-600">
                            {faceModelError}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex justify-center mb-4 md:mb-6 relative">
                        <div className="w-44 h-44 md:w-58 md:h-58 rounded-full bg-[#f4f8f8] border-2 border-dashed border-[#d1e0e0] flex items-center justify-center">
                          <button
                            type="button"
                            onClick={startCamera}
                            disabled={isFaceModelLoading}
                            className="bg-[#0f4f4f] text-white px-4 py-2 rounded-full font-semibold text-xs disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            {isFaceModelLoading ? "Loading..." : "Enable Camera"}
                          </button>
                        </div>
                      </div>
                      <p className="text-center text-xs text-gray-500 font-medium mb-8">
                        Click above to allow camera access
                      </p>
                    </motion.div>
                  )}

                  {selfieState === "capturing" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="bg-[#fcfdfd] mb-8 text-center h-[20px]">
                        {multipleFacesDetected ? (
                          <p className="text-sm text-red-600 font-semibold animate-pulse">
                            ⚠️ Multiple faces detected — only one person allowed
                          </p>
                        ) : sideViewDetected ? (
                          <p className="text-sm text-red-600 font-semibold animate-pulse">
                            ⚠️ Please look straight at the camera
                          </p>
                        ) : eyesClosedDetected ? (
                          <p className="text-sm text-red-600 font-semibold animate-pulse">
                            ⚠️ Please keep your eyes open
                          </p>
                        ) : maskDetected ? (
                          <p className="text-sm text-red-600 font-semibold animate-pulse">
                            ⚠️ Please remove your mask and glasses, then show
                            your forehead for face detection.
                          </p>
                        ) : (
                          <p className="text-sm text-gray-600 font-medium animate-pulse">
                            Hold still, matching liveness...
                          </p>
                        )}
                      </div>

                      <div className="flex justify-center mb-6 relative">
                        <div className="relative w-64 h-64 flex items-center justify-center">
                          {/* Animated SVG Border */}
                          <svg
                            className="absolute inset-0 w-full h-full transform -rotate-90 pointer-events-none"
                            viewBox="0 0 100 100"
                          >
                            <circle
                              cx="50"
                              cy="50"
                              r="48"
                              fill="transparent"
                              stroke="#fee2e2"
                              strokeWidth="4"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="48"
                              fill="transparent"
                              stroke={
                                captureProgress < 100 ? "#ef4444" : "#22c55e"
                              }
                              strokeWidth="4"
                              strokeDasharray="301.59"
                              strokeDashoffset={
                                301.59 - (captureProgress / 100) * 301.59
                              }
                              className="transition-all duration-150 ease-linear"
                            />
                          </svg>

                          <div className="w-[15rem] h-[15rem] rounded-full overflow-hidden relative bg-black flex items-center justify-center z-10">
                            <video
                              ref={videoRef}
                              autoPlay
                              playsInline
                              muted
                              onLoadedMetadata={(e) => {
                                e.target.width = e.target.videoWidth;
                                e.target.height = e.target.videoHeight;
                              }}
                              className="w-full h-full object-cover mirror-mode"
                              style={{ transform: "scaleX(-1)" }} // mirror video visually
                            ></video>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {selfieState === "uploading" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-10 text-center"
                    >
                      <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 border-4 border-[#0f4f4f] border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <h4 className="font-bold text-gray-900 text-lg">
                        Securely Uploading...
                      </h4>
                      <p className="text-gray-500 text-sm mt-2">
                        Processing your liveness check
                      </p>
                    </motion.div>
                  )}

                  {selfieState === "success" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelfieState("capture")}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-[clamp(10px,1vw,14px)] cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Back
                      </button>

                      <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-3 rounded-r-lg mb-8">
                        <p className="text-gray-600 text-sm">
                          This selfie confirms you are a real person. It is used
                          for identity verification only and is never public.
                        </p>
                      </div>

                      <div className="border border-[#0f4f4f] rounded-2xl p-8 mb-10 flex flex-col items-center transition-colors text-center bg-[#fBfdfd]">
                        <div className="w-10 h-10 rounded-full bg-[#0f4f4f] flex items-center justify-center text-white mb-4">
                          <Check strokeWidth={3} size={20} />
                        </div>
                        <h4 className="font-bold text-gray-900 text-lg mb-1 tracking-tight">
                          Selfie Captured
                        </h4>
                        <p className="text-gray-500 text-sm mb-4">
                          Liveness verified successfully
                        </p>
                        <div className="bg-[#eaf5ef] text-[#0f4f4f] text-sm font-semibold py-1.5 px-4 rounded-full flex gap-2 items-center">
                          <Check size={14} strokeWidth={3} /> Liveness Check
                          Passed
                        </div>
                      </div>

                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            void handleSubmit(onSubmit)();
                          }}
                          disabled={isSubmittingRegistration}
                          className="w-full bg-[#F59E0B] hover:bg-[#e0910d] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 md:py-4 rounded-[8px] flex items-center justify-center gap-2 transition-colors tracking-wide cursor-pointer text-xs"
                        >
                          {isSubmittingRegistration
                            ? "Completing Registration..."
                            : "Complete Registration"}{" "}
                          {!isSubmittingRegistration && (
                            <ArrowRight size={18} />
                          )}
                        </button>
                      </div>
                    </motion.div>
                  )}
                  {/* Hidden Canvas for capturing photo */}
                  <canvas ref={canvasRef} style={{ display: "none" }}></canvas>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
        <style
          dangerouslySetInnerHTML={{
            __html: `
            .custom-scrollbar::-webkit-scrollbar {
                width: 6px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
                background: transparent;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
                background-color: #cbd5e1;
                border-radius: 20px;
            }
        `,
          }}
        />
      </motion.div>
    </div>
  );
};

export default RegistrationModal;
