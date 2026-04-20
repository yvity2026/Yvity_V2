// "use client";
// import React, { useState, useRef, useEffect } from "react";
// import Image from "next/image";
// import { ArrowLeft, ArrowRight, Check } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";

// const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
//   const [step, setStep] = useState(1);
//   const [mobile, setMobile] = useState("");
//   const [otp, setOtp] = useState(["", "", "", ""]);
//   const otpRefs = useRef([]);

//   // Reset state when opened
//   useEffect(() => {
//     if (isOpen) {
//       setStep(1);
//       setMobile("");
//       setOtp(["", "", "", ""]);
//     }
//   }, [isOpen]);

//   if (!isOpen) return null;

//   const handleMobileChange = (e) => {
//     const val = e.target.value.replace(/\D/g, "");
//     if (val.length <= 10) setMobile(val);
//   };

//   const handleOtpChange = (index, value) => {
//     if (value.length > 1) value = value.slice(-1);
//     if (!/^\d*$/.test(value)) return;

//     const newOtp = [...otp];
//     newOtp[index] = value;
//     setOtp(newOtp);

//     // Auto focus next
//     if (value && index < 3) {
//       otpRefs.current[index + 1]?.focus();
//     }
//   };

//   const handleOtpKeyDown = (index, e) => {
//     if (e.key === "Backspace" && !otp[index] && index > 0) {
//       otpRefs.current[index - 1]?.focus();
//     }
//   };

//   const submitLogin = () => {
//     console.log("Submitting login with:", { mobile, otp: otp.join("") });
//     // Simulate API call and navigation
//     onClose();
//   };

//  const handlePaste = (e) => {
//   const pasteData = e.clipboardData.getData("text").trim();

//   if (!/^\d{4}$/.test(pasteData)) return;

//   const newOtp = pasteData.split("");
//   setOtp(newOtp);

//   // Focus last input
//   setTimeout(() => {
//     otpRefs.current[3]?.focus();
//   }, 0);
// };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-poppins">
//       <motion.div
//         initial={{ opacity: 0, scale: 0.95, y: 20 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.95, y: 20 }}
//         className="w-full max-w-[450px] bg-white rounded-3xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh] md:max-h-[95vh]"
//          style={{
//           boxShadow: '0 0 8px 2px rgba(245, 158, 11, 0.25)'
//         }}
//       >
//         {/* Clickable overlay to close (optional). Implementing explicit click outside to close */}
//         <div
//           className="absolute inset-0 cursor-pointer -z-10"
//           onClick={onClose}
//         />

//         {/* Header */}
//         <div className="bg-[#0f4f4f] px-6 py-8 relative w-full shrink-0 before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:bg-gradient-to-r before:from-[#0A4A4A] before:via-[#F59E0B] before:to-[#0A4A4A]">
//           <div className="flex justify-between items-start">
//             <div className="text-white">
//               <h2 className="text-[clamp(24px,4vw,32px)] font-semibold font-cormorant tracking-wide">
//                 {step === 1 ? "Welcome" : "Verify Your Number"}
//               </h2>
//               <p className="text-[clamp(12px,1.5vw,16px)] text-[#A9A9A9] text-sm mt-1">
//                 {step === 1
//                   ? "Enter your mobile number to continue"
//                   : `OTP sent to +91 ${mobile}`}
//               </p>
//             </div>
//             <div className="bg-white p-1 rounded">
//               <Image
//                 src="/Landing/Navbarlogo.png"
//                 alt="YVITY Logo"
//                 width={60}
//                 height={60}
//                 loading="eager"
//                 className="object-contain w-[60px] md:w-[70px] h-auto"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Body */}
//         <div className="p-6 md:p-8 overflow-y-auto min-h-0 custom-scrollbar flex-1">
//           <AnimatePresence mode="wait">
//             {step === 1 && (
//               <motion.div
//                 key="step1"
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: 20 }}
//               >
//                 <div className="mb-6">
//                   <label className="block text-[#374151] font-semibold mb-2 ml-1 text-[clamp(12px,1.5vw,16px)]">
//                     Mobile Number
//                   </label>
//                   <div className="flex bg-[#F8F6F1] rounded-lg overflow-hidden border border-[#E6E6E6] focus-within:border-[#0f4f4f] transition-colors outline-none">
//                     <span className="flex items-center justify-center px-4 font-bold text-[#374151]">
//                       +91
//                     </span>
//                     <input
//                       type="text"
//                       className="w-full py-4 bg-[#F7F4ED] outline-none text-gray-800 tracking-wider text-[clamp(10px,1vw,14px)] font-medium placeholder-[#6B7280]"
//                       placeholder="9876543210"
//                       value={mobile}
//                       onChange={handleMobileChange}
//                     />
//                   </div>
//                 </div>

//                 <p className="text-[clamp(8px,1vw,12px)] text-[#6B7280] mb-8 ml-1">
//                   We'll send an OTP - no Passwords needed
//                 </p>

//                 <button
//                   onClick={() => {
//                     if (mobile.length === 10) setStep(2);
//                   }}
//                   disabled={mobile.length !== 10}
//                   className="w-full bg-[#0A4A4A] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                 >
//                   Continue <ArrowRight size={18} />
//                 </button>

//                 <div className="mt-6 text-center text-sm text-[#6B7280]">
//                   Don't have an account?{" "}
//                   <button
//                     onClick={onSwitchToRegister}
//                     className="font-bold  text-[#0A4A4A] hover:transform-stroke hover:text-[#0a3a3a] cursor-pointer ml-2 cursor-pointer"
//                   >
//                     Register Now
//                   </button>
//                 </div>
//               </motion.div>
//             )}

//             {step === 2 && (
//               <motion.div
//                 key="step2"
//                 initial={{ opacity: 0, x: 20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: -20 }}
//               >
//                 <button
//                   onClick={() => setStep(1)}
//                   className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                 >
//                   <ArrowLeft size={16} /> Change Number
//                 </button>

//                 <div className="text-center mb-6">
//                   <p className="text-[#0f4f4f] font-semibold mb-4">
//                     Enter 4-digit OTP
//                   </p>
//                   <div className="flex justify-center gap-3">
//                     {otp.map((digit, idx) => (
//                       <input
//                         key={idx}
//                         ref={(element) => {
//                           otpRefs.current[idx] = element;
//                         }}
//                         type="text"
//                         className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border bg-[#F8F6F1] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
//                         value={digit}
//                         onChange={(e) => handleOtpChange(idx, e.target.value)}
//                         onKeyDown={(e) => handleOtpKeyDown(idx, e)}
//                         onPaste={handlePaste}
//                         style={{
//                            borderColor: digit ? '#F49F0F' : '#B7B7B7',
//                                    boxShadow: digit ? '0 0 4px 2px rgba(245, 158, 11, 0.25)' : 'none',
//                                    background:digit? '#FFF': '#F7F4ED',

//                         }}
//                       />
//                     ))}
//                   </div>
//                 </div>

//                 <div className="flex flex-col items-center gap-4">
//                   <button
//                     onClick={submitLogin}
//                     disabled={otp.join("").length !== 4}
//                     className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                   >
//                     Verify & Continue <ArrowRight size={18} />
//                   </button>

//                   <label className="flex items-center gap-3 text-sm text-gray-600 mt-2 cursor-pointer">
//                     <input
//                       type="checkbox"
//                       className="w-5 h-5 rounded border-gray-300 text-[#0f4f4f] focus:ring-[#0f4f4f]"
//                     />
//                     Remember this device for 30 days
//                   </label>

//                   <p className="text-gray-500 text-sm mt-2">
//                     <span className="text-[#0A4A4A] font-semibold cursor-pointer">Resend</span> in <span className="font-bold text-[#374151]">30</span> sec
//                   </p>
//                 </div>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default LoginModal;
"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";


// Zod Validation Schema
const loginSchema = z.object({
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number starting with 6-9"),
  otp: z
    .string()
    .length(4, "OTP must be 4 digits")
    .optional()
    .or(z.literal("")),
  rememberMe: z.boolean().default(false),
});

const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
  const [step, setStep] = useState(1);
  const otpRefs = useRef([]);
  
  // Local state purely for the individual 4 UI boxes to keep focus/paste logic intact
  const [otpArray, setOtpArray] = useState(["", "", "", ""]);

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
    resolver: zodResolver(loginSchema),
    defaultValues: { mobile: "", otp: "", rememberMe: false },
    mode: "onChange",
  });

  const mobileValue = watch("mobile") || "";
  const otpValue = watch("otp") || "";

  // Reset state and manage body scroll when opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      reset(); // Resets React Hook Form
      setOtpArray(["", "", "", ""]);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, reset]);

  if (!isOpen) return null;

  

const handleMobileChange = (e) => {
    // 1. \D completely removes non-numbers
    // 2. ^[0-5]+ instantly removes 0-5 if they are at the start
    const val = e.target.value
      .replace(/\D/g, "")
      .replace(/^[0-5]+/, ""); 

    if (val.length <= 10) {
      setValue("mobile", val, { shouldValidate: true });
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otpArray];
    newOtp[index] = value;
    setOtpArray(newOtp);
    setValue("otp", newOtp.join(""), { shouldValidate: true });

    // Auto focus next
    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpArray[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (!/^\d{4}$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    setOtpArray(newOtp);
    setValue("otp", pasteData, { shouldValidate: true });

    // Focus last input
    setTimeout(() => {
      otpRefs.current[3]?.focus();
    }, 0);
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    const isMobileValid = await trigger("mobile");
    if (isMobileValid) setStep(2);
  };

  const onSubmit = (data) => {
    console.log("Submitting login with:", data);
    // Simulate API call and navigation
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-poppins">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-[450px] bg-white rounded-3xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh] md:max-h-[95vh]"
        style={{
          boxShadow: "0 0 8px 2px rgba(245, 158, 11, 0.25)",
        }}
      >
        {/* Clickable overlay to close */}
        <div
          className="absolute inset-0 cursor-pointer -z-10"
          onClick={onClose}
        />

        {/* Header */}
        <div className="bg-[#0f4f4f] px-6 py-8 relative w-full shrink-0 before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:bg-gradient-to-r before:from-[#0A4A4A] before:via-[#F59E0B] before:to-[#0A4A4A]">
          <div className="flex justify-between items-start">
            <div className="text-white">
              <h2 className="text-[clamp(24px,4vw,32px)] font-semibold font-cormorant tracking-wide">
                {step === 1 ? "Welcome" : "Verify Your Number"}
              </h2>
              <p className="text-[clamp(12px,1.5vw,16px)] text-[#A9A9A9] text-sm mt-1">
                {step === 1
                  ? "Enter your mobile number to continue"
                  : `OTP sent to +91 ${mobileValue}`}
              </p>
            </div>
            <div className="bg-white p-1 rounded">
              <Image
                src="/Landing/Navbarlogo.png"
                alt="YVITY Logo"
                width={60}
                height={60}
                loading="eager"
                className="object-contain w-[60px] md:w-[70px] h-auto"
              />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 md:p-8 overflow-y-auto min-h-0 custom-scrollbar flex-1">
          {/* Form tag wrapped around the AnimatePresence */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <div className="mb-6">
                    <label className="block text-[#374151] font-semibold mb-2 ml-1 text-[clamp(12px,1.5vw,16px)]">
                      Mobile Number
                    </label>
                    <div className="flex bg-[#F8F6F1] rounded-lg overflow-hidden border border-[#E6E6E6] focus-within:border-[#0f4f4f] transition-colors outline-none">
                      <span className="flex items-center justify-center px-4 font-bold text-[#374151]">
                        +91
                      </span>
                      <input
                        type="text"
                        className="w-full py-4 bg-[#F7F4ED] outline-none text-gray-800 tracking-wider text-[clamp(10px,1vw,14px)] font-medium placeholder-[#6B7280]"
                        placeholder="9876543210"
                        value={mobileValue}
                        onChange={handleMobileChange}
                      />
                    </div>
                    {errors.mobile && (
                      <p className="text-red-500 text-xs mt-1 ml-1">
                        {errors.mobile.message}
                      </p>
                    )}
                  </div>

                  <p className="text-[clamp(8px,1vw,12px)] text-[#6B7280] mb-8 ml-1">
                    We'll send an OTP - no Passwords needed
                  </p>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={mobileValue.length !== 10}
                    className="w-full bg-[#0A4A4A] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Continue <ArrowRight size={18} />
                  </button>

                  <div className="mt-6 text-center text-sm text-[#6B7280]">
                    Don't have an account?{" "}
                    <button
                      type="button"
                      onClick={onSwitchToRegister}
                      className="font-bold text-[#0A4A4A] hover:transform-stroke hover:text-[#0a3a3a] cursor-pointer ml-2"
                    >
                      Register Now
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
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Change Number
                  </button>

                  <div className="text-center mb-6">
                    <p className="text-[#0f4f4f] font-semibold mb-4">
                      Enter 4-digit OTP
                    </p>
                    <div className="flex justify-center gap-3">
                      {otpArray.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(element) => {
                            otpRefs.current[idx] = element;
                          }}
                          type="text"
                          className="w-14 h-14 md:w-16 md:h-16 rounded-2xl border bg-[#F8F6F1] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
                          value={digit}
                          onChange={(e) =>
                            handleOtpChange(idx, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          onPaste={handlePaste}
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
                    {errors.otp && (
                      <p className="text-red-500 text-xs mt-2">
                        {errors.otp.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <button
                      type="submit"
                      disabled={otpValue.length !== 4}
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Verify & Continue <ArrowRight size={18} />
                    </button>

                    <label className="flex items-center gap-3 text-sm text-gray-600 mt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register("rememberMe")}
                        className="w-5 h-5 rounded border-gray-300 text-[#0f4f4f] focus:ring-[#0f4f4f]"
                      />
                      Remember this device for 30 days
                    </label>

                    <p className="text-gray-500 text-sm mt-2">
                      <span className="text-[#0A4A4A] font-semibold cursor-pointer">
                        Resend
                      </span>{" "}
                      in <span className="font-bold text-[#374151]">30</span>{" "}
                      sec
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginModal;