// "use client";
// import React, { useState, useRef, useEffect } from "react";
// import Image from "next/image";
// import { ArrowLeft, ArrowRight, Check, Calendar, ChevronDown, Camera } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import toast from "react-hot-toast";

// const RegistrationModal = ({ isOpen, onClose, onSwitchToLogin }) => {
//   const [step, setStep] = useState(1);
//   const [formData, setFormData] = useState({
//     fullName: "",
//     phone: "",
//     dob: "",
//     gender: "",
//     email: "",
//     city: "",
//     profession: "",
//   });
//   const [phoneOtp, setPhoneOtp] = useState(["", "", "", ""]);
//   const phoneOtpRefs = useRef([]);
//   const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
//   const [otp, setOtp] = useState(["", "", "", ""]);
//   const otpRefs = useRef([]);

//   // Selfie simulation state
//   const [selfieState, setSelfieState] = useState("instructions"); // 'instructions', 'capture', 'success'

//   useEffect(() => {
//     if (isOpen) {
//       setStep(1);
//       setFormData({
//         fullName: "",
//         phone: "",
//         dob: "",
//         gender: "",
//         email: "",
//         city: "",
//         profession: "",
//       });
//       setPhoneOtp(["", "", "", ""]);
//       setIsPhoneOtpSent(false);
//       setOtp(["", "", "", ""]);
//       setSelfieState("instructions");
//     }
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) {
//       document.body.style.overflow = "auto";
//       return undefined;
//     }

//     // Lock background scroll while the modal is visible.
//     document.body.style.overflow = "hidden";

//     return () => {
//       document.body.style.overflow = "auto";
//     };
//   }, [isOpen]);

//   if (!isOpen) return null;

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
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


//   const handlePhoneOtpChange = (index, value) => {
//     if (value.length > 1) value = value.slice(-1);
//     if (!/^\d*$/.test(value)) return;

//     const newPhoneOtp = [...phoneOtp];
//     newPhoneOtp[index] = value;
//     setPhoneOtp(newPhoneOtp);

//     if (value && index < 3) {
//       phoneOtpRefs.current[index + 1]?.focus();
//     }
//   };

//   const handlePhoneOtpKeyDown = (index, e) => {
//     if (e.key === "Backspace" && !phoneOtp[index] && index > 0) {
//       phoneOtpRefs.current[index - 1]?.focus();
//     }
//   };

//   const submitRegistration = () => {
//     console.log("Submitting registration:", { ...formData, otp: otp.join(""), phoneOtp: phoneOtp.join("") });
//     onClose();
//   };

//   // Helper for progress bar
//   const getStepStatus = (stepNum) => {
//     if (step > stepNum) return "completed";
//     if (step === stepNum) return "active";
//     if (step === 4 && selfieState === "success") return "completed"; // Final state
//     return "inactive";
//   };

//  const handleEmailPaste = (e) => {
//   const pasteData = e.clipboardData.getData("text").trim();

//   if (!/^\d{4}$/.test(pasteData)) return;

//   const newOtp = pasteData.split("");
//   setOtp(newOtp);

//   // Focus last input
//   setTimeout(() => {
//     otpRefs.current[3]?.focus();
//   }, 0);
// };

// const handlePhonePaste = (e) => {
//   const pasteData = e.clipboardData.getData("text").trim();

//   if (!/^\d{4}$/.test(pasteData)) return;

//   const newOtp = pasteData.split("");
//   setPhoneOtp(newOtp);

//   setTimeout(() => {
//     phoneOtpRefs.current[3]?.focus();
//   }, 0);
// };


//   const StepIndicator = ({ num, status }) => {
//     if (status === "completed" || (step === 4 && selfieState === "success")) {
//       return (
//         <div className="w-8 h-8 rounded-full bg-[#0D6060] flex items-center justify-center text-white z-10 shrink-0">
//           <Check size={16} strokeWidth={3} />
//         </div>
//       );
//     }
//     if (status === "active") {
//       return (
//         <div className="w-8 h-8 rounded-full bg-[#fceec9] flex items-center justify-center z-10 shrink-0 border border-white">
//           <div className="w-6 h-6 rounded-full bg-[#F49F0F] flex items-center justify-center text-white text-sm font-bold shadow-sm">
//             {num}
//           </div>
//         </div>
//       );
//     }
//     return (
//       <div className="w-8 h-8 rounded-full bg-[#F2F0E9] text-gray-500 font-semibold text-sm flex items-center justify-center z-10 shrink-0">
//         {num}
//       </div>
//     );
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 md:p-4 font-poppins">
//       <motion.div
//         initial={{ opacity: 0, scale: 0.95, y: 20 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
//         exit={{ opacity: 0, scale: 0.95, y: 20 }}
//         className="w-full max-w-[500px] bg-white rounded-3xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh] md:max-h-[95vh]"
//          style={{
//           boxShadow: '0 0 8px 2px rgba(245, 158, 11, 0.25)'
//         }}
//       >
//         <div className="absolute inset-0 cursor-pointer -z-10" onClick={onClose} />

//         {/* Header */}
//         <div className="bg-[#0f4f4f] px-6 py-8 relative w-full shrink-0 before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:bg-gradient-to-r before:from-[#0A4A4A] before:via-[#F59E0B] before:to-[#0A4A4A]">
//           <div className="flex justify-between items-start">
//             <div className="text-white">
//               <h2 className="text-[clamp(24px,4vw,32px)] font-semibold tracking-wide leading-tight font-cormorant">
//                 {step === 1 ? "Welcome" : "Create Your Account"}
//               </h2>
//               <p className="text-[#a0c4c4] text-sm md:text-base mt-1">
//                 {step === 1 ? "Enter your Details" : "One-time setup - takes 2 minutes"}
//               </p>
//             </div>
//             <div className="bg-white p-1 rounded">
//               <Image
//                 src="/Landing/Navbarlogo.png"
//                 alt="YVITY Logo"
//                 width={60}
//                 height={60}
//                 loading="eager"
//                 className="object-contain w-[50px] md:w-[70px] h-auto"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Form Body container */}
//         <div className="px-6 py-6 md:p-8 overflow-y-auto min-h-0 custom-scrollbar flex-1">
//           {/* Progress Bar */}
//           <div className="flex items-center justify-between relative mb-8 px-4" style={{ display: step === 1 ? 'none' : 'flex' }}>
//             <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[1px] bg-gray-200" />
//             <StepIndicator num="1" status={getStepStatus(2)} />
//             <StepIndicator num="2" status={getStepStatus(3)} />
//             <StepIndicator num="3" status={getStepStatus(4)} />
//           </div>

//           <AnimatePresence mode="wait">
//             {step === 1 && (
//               <motion.div
//                 key="step1"
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: 20 }}
//               >
//                 <button
//                   onClick={onClose}
//                   className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                 >
//                   <ArrowLeft size={16} /> Back
//                 </button>

//                 <div className="space-y-4 md:space-y-5">
//                   <div>
//                     <label className="block text-gray-800 font-semibold mb-2">
//                       Full Name <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       name="fullName"
//                       value={formData.fullName}
//                       onChange={handleInputChange}
//                       placeholder="e.g. Krishna Mohan Noti"
//                       className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-gray-800 font-semibold mb-2">
//                       Phone <span className="text-red-500">*</span>
//                     </label>
//                     <div className="flex bg-[#fcfbf9] rounded-xl overflow-hidden border border-gray-200 focus-within:border-[#0f4f4f] transition-colors">
//                       <span className="flex items-center justify-center px-4 font-bold text-[#374151]">
//                         +91
//                       </span>
//                       <input
//                         name="phone"
//                         type="text"
//                         value={formData.phone}
//                         onChange={(e) => {
//                           const val = e.target.value.replace(/\D/g, "");
//                           if (val.length <= 10) handleInputChange({ target: { name: 'phone', value: val } });
//                         }}
//                         placeholder="9876543210"
//                         className="w-full py-3.5 bg-[#F7F4ED] outline-none text-gray-800 transition-colors"
//                       />
//                     </div>
//                     <div className="flex justify-end mt-2">
//                       <button
//                         onClick={() => { if (formData.phone.length === 10) setIsPhoneOtpSent(true); else toast.error('Enter valid phone number'); }}
//                         className="text-sm font-semibold text-[#0f4f4f] hover:text-[#0a3a3a] cursor-pointer">
//                         Send OTP
//                       </button>
//                     </div>
//                   </div>

//                   <AnimatePresence>
//                     {isPhoneOtpSent && (
//                       <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-2 overflow-hidden">
//                         <p className="text-[#0f4f4f] flex justify-center font-semibold mb-4 text-sm md:text-base">
//                           Enter 4-digit OTP
//                         </p>
//                         <div className="flex justify-center gap-3">
//                           {phoneOtp.map((digit, idx) => (
//                             <input
//                               key={`phone-otp-${idx}`}
//                               ref={(element) => {
//                                 phoneOtpRefs.current[idx] = element;
//                               }}
//                               type="text"
//                               className="w-12 h-12 md:w-14 md:h-14 rounded-2xl border bg-[#fcfbf9] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
//                               value={digit}
//                               onChange={(e) => handlePhoneOtpChange(idx, e.target.value)}
//                               onKeyDown={(e) => handlePhoneOtpKeyDown(idx, e)}
//                               onPaste={handlePhonePaste }
//                               style={{
//                                 borderColor: digit ? '#F49F0F' : '#B7B7B7',
//                                    boxShadow: digit ? '0 0 4px 2px rgba(245, 158, 11, 0.25)' : 'none',
//                                    background:digit? '#FFF': '#F7F4ED',
//                               }}
//                             />
//                           ))}
//                         </div>
//                         <div className="flex justify-end mt-3">
//                           <button className="text-sm font-semibold text-gray-500 hover:text-gray-800 cursor-pointer">
//                             Resend OTP
//                           </button>
//                         </div>
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </div>

//                 <div className="mt-8">
//                   <button
//                     onClick={() => {
//                       if (formData.fullName && formData.phone.length === 10 && phoneOtp.join("").length === 4) setStep(2);
//                       else toast.error('Please complete all fields and verify phone');
//                     }}
//                     className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                   >
//                     Verify Identity <ArrowRight size={18} />
//                   </button>
//                 </div>

//                 <div className="mt-6 text-center text-sm text-gray-500">
//                   Already have an account?{" "}
//                   <button
//                     onClick={onSwitchToLogin}
//                     className="font-bold text-[#0f4f4f] hover:underline hover:text-[#0a3a3a] cursor-pointer"
//                   >
//                     Login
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
//                   <ArrowLeft size={16} /> Back
//                 </button>

//                 <div className="space-y-4 md:space-y-5">
//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-gray-800 font-semibold mb-2">
//                         DOB <span className="text-red-500">*</span>
//                       </label>
//                       <div className="relative">
//                         <input
//                           name="dob"
//                           type="date"
//                           value={formData.dob}
//                           onChange={handleInputChange}
//                           placeholder="dd - mm - yyyy"
//                           className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 pr-10 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                          
//                         />
                        
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-gray-800 font-semibold mb-2">
//                         Gender <span className="text-red-500">*</span>
//                       </label>
//                       <div className="relative">
//                         <select
//                           name="gender"
//                           value={formData.gender}
//                           onChange={handleInputChange}
//                           className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 pr-10 outline-none focus:border-[#0f4f4f] text-gray-800 appearance-none transition-colors cursor-pointer"
//                         >
//                           <option value="" disabled hidden>Select</option>
//                           <option value="male">Male</option>
//                           <option value="female">Female</option>
//                           <option value="other">Other</option>
//                         </select>
//                         <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-gray-800 font-semibold mb-2">
//                       Email Address <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       name="email"
//                       value={formData.email}
//                       onChange={handleInputChange}
//                       placeholder="you@email.com"
//                       className="w-full bg-[#F7F4ED] border border-gray-200 rounded-lg px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-gray-800 font-semibold mb-2">
//                       City <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       name="city"
//                       value={formData.city}
//                       onChange={handleInputChange}
//                       placeholder="e.g. Nellore, Hyderabad, Vijayawada"
//                       className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-gray-800 font-semibold mb-2">
//                       Profession <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       name="profession"
//                       value={formData.profession}
//                       onChange={handleInputChange}
//                       placeholder="Enter your profession"
//                       className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
//                     />
//                   </div>
//                 </div>

//                 <div className="mt-8">
//                   <button
//                     onClick={() => {
//                       if (formData.email) setStep(3);
//                       else toast.error('Please fill required fields');
//                     }}
//                     className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                   >
//                     Continue <ArrowRight size={18} />
//                   </button>
//                 </div>
//               </motion.div>
//             )}

//             {step === 3 && (
//               <motion.div
//                 key="step3"
//                 initial={{ opacity: 0, x: 20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: -20 }}
//               >
//                 <button
//                   onClick={() => setStep(2)}
//                   className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                 >
//                   <ArrowLeft size={16} /> Back to details
//                 </button>

//                 <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-4 rounded-r-lg mb-8">
//                   <p className="text-gray-600 text-sm md:text-base">
//                     We sent a 4 - digit OTP to your email <span className="font-semibold">{formData.email || 'you@email.com'}</span> to verify it's yours.
//                   </p>
//                 </div>

//                 <div className="text-center mb-6">
//                   <p className="text-[#0f4f4f] font-semibold mb-4 text-lg">
//                     Enter Email OTP
//                   </p>
//                   <div className="flex justify-center gap-3">
//                     {otp.map((digit, idx) => (
//                       <input
//                         key={`email-otp-${idx}`}
//                         ref={(element) => {
//                           otpRefs.current[idx] = element;
//                         }}
//                         type="text"
//                         className="w-14 h-14 md:w-[60px] md:h-[60px] rounded-2xl border bg-[#fcfbf9] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
//                         value={digit}
//                         onChange={(e) => handleOtpChange(idx, e.target.value)}
//                         onKeyDown={(e) => handleOtpKeyDown(idx, e)}
//                         onPaste={handleEmailPaste}
//                         style={{
//                           borderColor: digit ? '#F49F0F' : '#B7B7B7',
//                                    boxShadow: digit ? '0 0 4px 2px rgba(245, 158, 11, 0.25)' : 'none',
//                                    background:digit? '#FFF': '#F7F4ED',

//                         }}
//                       />
//                     ))}
//                   </div>
//                   <div className="flex justify-end mt-4">
//                     <button className="text-sm font-semibold text-gray-500 hover:text-gray-800 cursor-pointer">
//                       Resend OTP
//                     </button>
//                   </div>
//                 </div>

//                 <div className="mt-8">
//                   <button
//                     onClick={() => {
//                       if (otp.join("").length === 4) setStep(4);
//                     }}
//                     disabled={otp.join("").length !== 4}
//                     className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                   >
//                     Verify Email <ArrowRight size={18} />
//                   </button>
//                 </div>
//               </motion.div>
//             )}

//             {step === 4 && (
//               <motion.div
//                 key="step4"
//                 initial={{ opacity: 0, x: 20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: -20 }}
//               >
//                 {selfieState === "instructions" && (
//                   <div>
//                     <button
//                       onClick={() => setStep(3)}
//                       className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                     >
//                       <ArrowLeft size={16} /> Back
//                     </button>

//                     <div className="flex justify-center mb-6">
//                       <div className="w-56 h-56 rounded-full bg-[#f4f8f8] border-2 border-dashed border-[#d1e0e0]"></div>
//                     </div>

//                     <div className="text-center">
//                       <h3 className="text-xl font-bold text-gray-900 mb-4">"Quick Live Identity Check"</h3>
//                       <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-4 rounded-r-lg mb-8">
//                         <p className="text-gray-600 text-sm">
//                           "Please blink your eyes twice to verify that you're live."
//                         </p>
//                       </div>
//                     </div>
//                     <div className="mt-4">
//                       <button
//                         onClick={() => setSelfieState("capture")}
//                         className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
//                       >
//                         Submit <ArrowRight size={18} />
//                       </button>
//                     </div>
//                   </div>
//                 )}

//                 {selfieState === "capture" && (
//                   <div>
//                     <button
//                       onClick={() => setSelfieState("instructions")}
//                       className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                     >
//                       <ArrowLeft size={16} /> Back
//                     </button>

//                     <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-3 rounded-r-lg mb-6">
//                       <p className="text-gray-600 text-sm">
//                         This selfie confirms you are a real person. It's used for identity verification only and is never public.
//                       </p>
//                     </div>

//                     <div
//                       className="border-2 border-dashed border-gray-300 rounded-2xl p-8 mb-6 cursor-pointer hover:bg-gray-50 flex flex-col items-center gap-3 transition-colors text-center"
//                       onClick={() => setSelfieState("success")}
//                     >
//                       <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-[#2a3038] mb-2">
//                         <Camera strokeWidth={2.5} />
//                       </div>
//                       <h4 className="font-bold text-gray-900 text-lg leading-tight">Take a Selfie</h4>
//                       <p className="text-gray-500 text-sm">Live photo for liveness check</p>
//                     </div>

//                     <p className="text-center text-sm text-gray-500 font-medium mb-8">
//                       Click to simulate selfie capture
//                     </p>

//                     <div className="mt-4">
//                       <button
//                         disabled
//                         className="w-full bg-[#f9d799] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors bg-opacity-70 cursor-pointer"
//                       >
//                         Complete Registration <ArrowRight size={18} />
//                       </button>
//                     </div>
//                   </div>
//                 )}

//                 {selfieState === "success" && (
//                   <motion.div
//                     initial={{ opacity: 0, scale: 0.9 }}
//                     animate={{ opacity: 1, scale: 1 }}
//                   >
//                     <button
//                       onClick={() => setSelfieState("capture")}
//                       className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
//                     >
//                       <ArrowLeft size={16} /> Back
//                     </button>

//                     <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-3 rounded-r-lg mb-8">
//                       <p className="text-gray-600 text-sm">
//                         This selfie confirms you are a real person. It's used for identity verification only and is never public.
//                       </p>
//                     </div>

//                     <div className="border border-[#0f4f4f] rounded-2xl p-8 mb-10 flex flex-col items-center transition-colors text-center bg-[#fBfdfd]">
//                       <div className="w-10 h-10 rounded-full bg-[#0f4f4f] flex items-center justify-center text-white mb-4">
//                         <Check strokeWidth={3} size={20} />
//                       </div>
//                       <h4 className="font-bold text-gray-900 text-lg mb-1 tracking-tight">Selfie Captured</h4>
//                       <p className="text-gray-500 text-sm mb-4">Liveness verified successfully</p>
//                       <div className="bg-[#eaf5ef] text-[#0f4f4f] text-sm font-semibold py-1.5 px-4 rounded-full flex gap-2 items-center">
//                         <Check size={14} strokeWidth={3} /> Liveness Check Passed
//                       </div>
//                     </div>

//                     <div className="mt-4">
//                       <button
//                         onClick={submitRegistration}
//                         className="w-full bg-[#F59E0B] hover:bg-[#e0910d] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors tracking-wide cursor-pointer"
//                       >
//                         Complete Registration <ArrowRight size={18} />
//                       </button>
//                     </div>
//                   </motion.div>
//                 )}
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>
//         <style dangerouslySetInnerHTML={{
//           __html: `
//             .custom-scrollbar::-webkit-scrollbar {
//                 width: 6px;
//             }
//             .custom-scrollbar::-webkit-scrollbar-track {
//                 background: transparent;
//             }
//             .custom-scrollbar::-webkit-scrollbar-thumb {
//                 background-color: #cbd5e1;
//                 border-radius: 20px;
//             }
//         `}} />
//       </motion.div>
//     </div>
//   );
// };

// export default RegistrationModal;

"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Calendar, ChevronDown, Camera } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Zod Validation Schema
// Zod Validation Schema
const registrationSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number starting with 6-9"),
  phoneOtp: z.string().length(4, "4-digit OTP required").optional().or(z.literal("")),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Enter a valid email address"),
  city: z.string().min(1, "City is required"),
  profession: z.string().min(1, "Profession is required"),
  emailOtp: z.string().length(4, "4-digit OTP required").optional().or(z.literal("")),
});

const RegistrationModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const [step, setStep] = useState(1);
  
  // Local array states purely for UI interaction (focus, paste, backspace)
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", ""]);
  const phoneOtpRefs = useRef([]);
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  
  const [otp, setOtp] = useState(["", "", "", ""]); // Email OTP
  const otpRefs = useRef([]);

  // Selfie simulation state
  const [selfieState, setSelfieState] = useState("instructions"); // 'instructions', 'capture', 'success'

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

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      reset(); // Reset form state
      setPhoneOtp(["", "", "", ""]);
      setIsPhoneOtpSent(false);
      setOtp(["", "", "", ""]);
      setSelfieState("instructions");
    }
  }, [isOpen, reset]);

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

  // Custom handlers to sync local UI logic with React Hook Form
const handlePhoneChange = (e) => {
    const val = e.target.value
      .replace(/\D/g, "")
      .replace(/^[0-5]+/, "");

    if (val.length <= 10) {
      setValue("phone", val, { shouldValidate: true });
    }
  };

  const handlePhoneOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;

    const newPhoneOtp = [...phoneOtp];
    newPhoneOtp[index] = value;
    setPhoneOtp(newPhoneOtp);
    setValue("phoneOtp", newPhoneOtp.join(""), { shouldValidate: true });

    if (value && index < 3) {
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
    if (!/^\d{4}$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    setPhoneOtp(newOtp);
    setValue("phoneOtp", pasteData, { shouldValidate: true });

    setTimeout(() => {
      phoneOtpRefs.current[3]?.focus();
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
    if (value && index < 3) {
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
    if (!/^\d{4}$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    setOtp(newOtp);
    setValue("emailOtp", pasteData, { shouldValidate: true });

    // Focus last input
    setTimeout(() => {
      otpRefs.current[3]?.focus();
    }, 0);
  };

  const onSubmit = (data) => {
    console.log("Submitting registration:", data);
    onClose();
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 md:p-4 font-poppins">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-[500px] bg-white rounded-3xl overflow-hidden relative shadow-2xl flex flex-col max-h-[90vh] md:max-h-[95vh]"
        style={{
          boxShadow: '0 0 8px 2px rgba(245, 158, 11, 0.25)'
        }}
      >
        <div className="absolute inset-0 cursor-pointer -z-10" onClick={onClose} />

        {/* Header */}
        <div className="bg-[#0f4f4f] px-6 py-8 relative w-full shrink-0 before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[6px] before:bg-gradient-to-r before:from-[#0A4A4A] before:via-[#F59E0B] before:to-[#0A4A4A]">
          <div className="flex justify-between items-start">
            <div className="text-white">
              <h2 className="text-[clamp(24px,4vw,32px)] font-semibold tracking-wide leading-tight font-cormorant">
                {step === 1 ? "Welcome" : "Create Your Account"}
              </h2>
              <p className="text-[#a0c4c4] text-sm md:text-base mt-1">
                {step === 1 ? "Enter your Details" : "One-time setup - takes 2 minutes"}
              </p>
            </div>
            <div className="bg-white p-1 rounded">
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
        <div className="px-6 py-6 md:p-8 overflow-y-auto min-h-0 custom-scrollbar flex-1">
          {/* Progress Bar */}
          <div className="flex items-center justify-between relative mb-8 px-4" style={{ display: step === 1 ? 'none' : 'flex' }}>
            <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[1px] bg-gray-200" />
            <StepIndicator num="1" status={getStepStatus(2)} />
            <StepIndicator num="2" status={getStepStatus(3)} />
            <StepIndicator num="3" status={getStepStatus(4)} />
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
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
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <div className="space-y-4 md:space-y-5">
                    <div>
                      <label className="block text-gray-800 font-semibold mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("fullName")}
                        placeholder="e.g. Krishna Mohan Noti"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                      />
                      {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2">
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <div className="flex bg-[#fcfbf9] rounded-xl overflow-hidden border border-gray-200 focus-within:border-[#0f4f4f] transition-colors">
                        <span className="flex items-center justify-center px-4 font-bold text-[#374151]">
                          +91
                        </span>
                        <input
                          type="text"
                          value={phoneValue}
                          onChange={handlePhoneChange}
                          placeholder="9876543210"
                          className="w-full py-3.5 bg-[#F7F4ED] outline-none text-gray-800 transition-colors"
                        />
                      </div>
                      {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                      <div className="flex justify-end mt-2">
                        <button
                          type="button"
                          onClick={async () => { 
                            const isPhoneValid = await trigger("phone");
                            if (isPhoneValid) setIsPhoneOtpSent(true); 
                            else toast.error('Enter valid phone number'); 
                          }}
                          className="text-sm font-semibold text-[#0f4f4f] hover:text-[#0a3a3a] cursor-pointer">
                          Send OTP
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isPhoneOtpSent && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-2 overflow-hidden">
                          <p className="text-[#0f4f4f] flex justify-center font-semibold mb-4 text-sm md:text-base">
                            Enter 4-digit OTP
                          </p>
                          <div className="flex justify-center gap-3">
                            {phoneOtp.map((digit, idx) => (
                              <input
                                key={`phone-otp-${idx}`}
                                ref={(element) => {
                                  phoneOtpRefs.current[idx] = element;
                                }}
                                type="text"
                                className="w-12 h-12 md:w-14 md:h-14 rounded-2xl border bg-[#fcfbf9] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
                                value={digit}
                                onChange={(e) => handlePhoneOtpChange(idx, e.target.value)}
                                onKeyDown={(e) => handlePhoneOtpKeyDown(idx, e)}
                                onPaste={handlePhonePaste}
                                style={{
                                  borderColor: digit ? '#F49F0F' : '#B7B7B7',
                                  boxShadow: digit ? '0 0 4px 2px rgba(245, 158, 11, 0.25)' : 'none',
                                  background: digit ? '#FFF': '#F7F4ED',
                                }}
                              />
                            ))}
                          </div>
                          {errors.phoneOtp && <p className="text-red-500 text-xs mt-2 text-center">{errors.phoneOtp.message}</p>}
                          <div className="flex justify-end mt-3">
                            <button type="button" className="text-sm font-semibold text-gray-500 hover:text-gray-800 cursor-pointer">
                              Resend OTP
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={async () => {
                        const isValid = await trigger(["fullName", "phone"]);
                        if (isValid && phoneOtp.join("").length === 4) setStep(2);
                        else toast.error('Please complete all fields and verify phone');
                      }}
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Verify Identity <ArrowRight size={18} />
                    </button>
                  </div>

                  <div className="mt-6 text-center text-sm text-gray-500">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={onSwitchToLogin}
                      className="font-bold text-[#0f4f4f] hover:underline hover:text-[#0a3a3a] cursor-pointer"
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
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <div className="space-y-4 md:space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-800 font-semibold mb-2">
                          DOB <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            {...register("dob")}
                            className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 pr-10 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                          />
                        </div>
                        {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob.message}</p>}
                      </div>
                      <div>
                        <label className="block text-gray-800 font-semibold mb-2">
                          Gender <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            {...register("gender")}
                            className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 pr-10 outline-none focus:border-[#0f4f4f] text-gray-800 appearance-none transition-colors cursor-pointer"
                          >
                            <option value="" disabled hidden>Select</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                        </div>
                        {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("email")}
                        placeholder="you@email.com"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-lg px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                      />
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("city")}
                        placeholder="e.g. Nellore, Hyderabad, Vijayawada"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                      />
                      {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                    </div>

                    <div>
                      <label className="block text-gray-800 font-semibold mb-2">
                        Profession <span className="text-red-500">*</span>
                      </label>
                      <input
                        {...register("profession")}
                        placeholder="Enter your profession"
                        className="w-full bg-[#F7F4ED] border border-gray-200 rounded-xl px-4 py-3.5 outline-none focus:border-[#0f4f4f] text-gray-800 transition-colors"
                      />
                      {errors.profession && <p className="text-red-500 text-xs mt-1">{errors.profession.message}</p>}
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={async () => {
                        const isValid = await trigger(["dob", "gender", "email", "city", "profession"]);
                        if (isValid) setStep(3);
                        else toast.error('Please fill required fields correctly');
                      }}
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Continue <ArrowRight size={18} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back to details
                  </button>

                  <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-4 rounded-r-lg mb-8">
                    <p className="text-gray-600 text-sm md:text-base">
                      We sent a 4 - digit OTP to your email <span className="font-semibold">{emailValue || 'you@email.com'}</span> to verify it's yours.
                    </p>
                  </div>

                  <div className="text-center mb-6">
                    <p className="text-[#0f4f4f] font-semibold mb-4 text-lg">
                      Enter Email OTP
                    </p>
                    <div className="flex justify-center gap-3">
                      {otp.map((digit, idx) => (
                        <input
                          key={`email-otp-${idx}`}
                          ref={(element) => {
                            otpRefs.current[idx] = element;
                          }}
                          type="text"
                          className="w-14 h-14 md:w-[60px] md:h-[60px] rounded-2xl border bg-[#fcfbf9] text-center text-xl font-bold text-gray-800 outline-none focus:border-[#F49F0F] focus:ring-1 focus:ring-[#F49F0F] transition-all"
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          onPaste={handleEmailPaste}
                          style={{
                            borderColor: digit ? '#F49F0F' : '#B7B7B7',
                            boxShadow: digit ? '0 0 4px 2px rgba(245, 158, 11, 0.25)' : 'none',
                            background: digit ? '#FFF': '#F7F4ED',
                          }}
                        />
                      ))}
                    </div>
                    {errors.emailOtp && <p className="text-red-500 text-xs mt-2">{errors.emailOtp.message}</p>}
                    <div className="flex justify-end mt-4">
                      <button type="button" className="text-sm font-semibold text-gray-500 hover:text-gray-800 cursor-pointer">
                        Resend OTP
                      </button>
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={async () => {
                        const isValid = await trigger("emailOtp");
                        if (isValid && otp.join("").length === 4) setStep(4);
                      }}
                      disabled={otp.join("").length !== 4}
                      className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] disabled:bg-gray-300 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Verify Email <ArrowRight size={18} />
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
                        onClick={() => setStep(3)}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Back
                      </button>

                      <div className="flex justify-center mb-6">
                        <div className="w-56 h-56 rounded-full bg-[#f4f8f8] border-2 border-dashed border-[#d1e0e0]"></div>
                      </div>

                      <div className="text-center">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">"Quick Live Identity Check"</h3>
                        <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-4 rounded-r-lg mb-8">
                          <p className="text-gray-600 text-sm">
                            "Please blink your eyes twice to verify that you're live."
                          </p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => setSelfieState("capture")}
                          className="w-full bg-[#0f4f4f] hover:bg-[#0a3a3a] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          Submit <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  {selfieState === "capture" && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelfieState("instructions")}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Back
                      </button>

                      <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-3 rounded-r-lg mb-6">
                        <p className="text-gray-600 text-sm">
                          This selfie confirms you are a real person. It's used for identity verification only and is never public.
                        </p>
                      </div>

                      <div
                        className="border-2 border-dashed border-gray-300 rounded-2xl p-8 mb-6 cursor-pointer hover:bg-gray-50 flex flex-col items-center gap-3 transition-colors text-center"
                        onClick={() => setSelfieState("success")}
                      >
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-[#2a3038] mb-2">
                          <Camera strokeWidth={2.5} />
                        </div>
                        <h4 className="font-bold text-gray-900 text-lg leading-tight">Take a Selfie</h4>
                        <p className="text-gray-500 text-sm">Live photo for liveness check</p>
                      </div>

                      <p className="text-center text-sm text-gray-500 font-medium mb-8">
                        Click to simulate selfie capture
                      </p>

                      <div className="mt-4">
                        <button
                          type="button"
                          disabled
                          className="w-full bg-[#f9d799] text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors bg-opacity-70 cursor-not-allowed"
                        >
                          Complete Registration <ArrowRight size={18} />
                        </button>
                      </div>
                    </div>
                  )}

                  {selfieState === "success" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelfieState("capture")}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-6 text-sm cursor-pointer"
                      >
                        <ArrowLeft size={16} /> Back
                      </button>

                      <div className="bg-[#f0f4f4] border-l-4 border-[#0f4f4f] p-3 rounded-r-lg mb-8">
                        <p className="text-gray-600 text-sm">
                          This selfie confirms you are a real person. It's used for identity verification only and is never public.
                        </p>
                      </div>

                      <div className="border border-[#0f4f4f] rounded-2xl p-8 mb-10 flex flex-col items-center transition-colors text-center bg-[#fBfdfd]">
                        <div className="w-10 h-10 rounded-full bg-[#0f4f4f] flex items-center justify-center text-white mb-4">
                          <Check strokeWidth={3} size={20} />
                        </div>
                        <h4 className="font-bold text-gray-900 text-lg mb-1 tracking-tight">Selfie Captured</h4>
                        <p className="text-gray-500 text-sm mb-4">Liveness verified successfully</p>
                        <div className="bg-[#eaf5ef] text-[#0f4f4f] text-sm font-semibold py-1.5 px-4 rounded-full flex gap-2 items-center">
                          <Check size={14} strokeWidth={3} /> Liveness Check Passed
                        </div>
                      </div>

                      <div className="mt-4">
                        <button
                          type="submit"
                          className="w-full bg-[#F59E0B] hover:bg-[#e0910d] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors tracking-wide cursor-pointer"
                        >
                          Complete Registration <ArrowRight size={18} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
        <style dangerouslySetInnerHTML={{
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
        `}} />
      </motion.div>
    </div>
  );
};

export default RegistrationModal;