// import React, { useEffect, useRef, useState } from "react";
// import { IoClose, IoCloudUploadOutline } from "react-icons/io5";
// import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi";
// import { LuPlus } from "react-icons/lu";
// import { MdKeyboardArrowDown } from "react-icons/md";
// import Image from "next/image";
// import toast from "react-hot-toast";

// const SERVICE_TYPE_OPTIONS = [
//   "Life Insurance",
//   "Health Insurance",
//   "General Insurance",
//   "Other",
// ];

// const COMPANY_OPTIONS = {
//   "Life Insurance": [
//     "Life Insurance Corporation of India (LIC)",
//     "HDFC Life Insurance",
//     "SBI Life Insurance",
//     "ICICI Prudential Life Insurance",
//     "Max Life Insurance",
//     "Tata AIA Life Insurance",
//     "Bajaj Allianz Life Insurance",
//     "Kotak Mahindra Life Insurance",
//     "Aditya Birla Sun Life Insurance",
//     "PNB MetLife India Insurance",
//     "Canara HSBC Life Insurance",
//     "IndiaFirst Life Insurance",
//     "Edelweiss Tokio Life Insurance",
//     "Ageas Federal Life Insurance",
//     "Aviva Life Insurance",
//     "Bharti AXA Life Insurance",
//     "Bandhan Life Insurance",
//   ],
//   "Health Insurance": [
//     "Star Health and Allied Insurance",
//     "Niva Bupa Health Insurance",
//     "Care Health Insurance",
//     "Aditya Birla Health Insurance",
//     "ManipalCigna Health Insurance",
//     "Galaxy Health Insurance",
//   ],
//   "General Insurance": [
//     "New India Assurance",
//     "United India Insurance",
//     "Oriental Insurance Company",
//     "National Insurance Company",
//     "ICICI Lombard General Insurance",
//     "Bajaj Allianz General Insurance",
//     "Tata AIG General Insurance",
//     "HDFC ERGO General Insurance",
//     "Reliance General Insurance",
//     "IFFCO Tokio General Insurance",
//     "Cholamandalam MS General Insurance",
//     "Future Generali India Insurance",
//     "Go Digit General Insurance",
//     "ACKO General Insurance",
//     "Universal Sompo General Insurance",
//     "Raheja QBE General Insurance",
//     "SBI General Insurance",
//     "Shriram General Insurance",
//     "Magma HDI General Insurance",
//     "Navi General Insurance",
//     "Zuno General Insurance",
//   ],
// };

// const createInitialServices = (services = []) =>
//   services.map((service, index) => ({
//     ...service,
//     id: service.id ?? Date.now() + index,
//   }));

// const createEmptyServiceDraft = () => ({
//   service: "",
//   company: "",
//   experience: "",
//   fromYear: "",
//   toYear: "",
//   numberOfClients: "",
//   keyServices: [""],
//   designation: "",
// });

// const AdvisorFormModal = ({
//   isOpen,
//   onClose,
//   onContinue,
//   onBack,
//   form,
//   isSubmitting = false,
// }) => {
//   const [currentStep, setCurrentStep] = useState(1);
//   const [file, setFile] = useState(() => form?.certificate_file || null);
//   const [formData, setFormData] = useState(() => ({
//     services: createInitialServices(form?.services || []),
//     bio: form?.bio || "",
//     certificate_url: form?.certificate_url || "",
//   }));
//   const [licenseNumber, setLicenseNumber] = useState(
//     () => form?.services?.[0]?.license || ""
//   );
//   const [serviceData, setServiceData] = useState(createEmptyServiceDraft);
//   const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
//   const [companySearchTerm, setCompanySearchTerm] = useState("");

//   const companyDropdownRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const soundsRef = useRef({});

//   const companyOptions = COMPANY_OPTIONS[serviceData.service] || [];
//   const isOtherServiceType = serviceData.service === "Other";
//   const filteredCompanyOptions = companyOptions.filter((option) =>
//     option.toLowerCase().includes(companySearchTerm.trim().toLowerCase())
//   );

//   const availableServices = SERVICE_TYPE_OPTIONS.filter(
//     (service) =>
//       !formData.services.some(
//         (addedService) =>
//           addedService.service === service && addedService.service !== "Other"
//       )
//   );

//   useEffect(() => {
//     soundsRef.current = {
//       success: new Audio("/sounds/success.mp3"),
//     };
//   }, []);

//   useEffect(() => {
//     if (!isCompanyDropdownOpen) return;

//     const handleClickOutside = (event) => {
//       if (
//         companyDropdownRef.current &&
//         !companyDropdownRef.current.contains(event.target)
//       ) {
//         setIsCompanyDropdownOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [isCompanyDropdownOpen]);

//   const playSuccess = () => {
//     const sound = soundsRef.current.success;
//     if (!sound) return;

//     sound.currentTime = 0;
//     sound.volume = 0.5;
//     sound.play().catch(() => { });
//   };

//   const resetServiceDraft = () => {
//     setServiceData(createEmptyServiceDraft());
//     setIsCompanyDropdownOpen(false);
//     setCompanySearchTerm("");
//   };

//   const handleKeyServiceChange = (index, value) => {
//     setServiceData((prev) => {
//       const nextKeyServices = [...prev.keyServices];
//       nextKeyServices[index] = value;

//       return {
//         ...prev,
//         keyServices: nextKeyServices,
//       };
//     });
//   };

//   const addKeyServicePoint = () => {
//     if (serviceData.keyServices.some((item) => !String(item || "").trim())) {
//       toast.error("Fill existing point before adding new");
//       return;
//     }

//     setServiceData((prev) => ({
//       ...prev,
//       keyServices: [...prev.keyServices, ""],
//     }));
//   };

//   const removeKeyServicePoint = (index) => {
//     if (serviceData.keyServices.length === 1) {
//       toast.error("At least one key service is required");
//       return;
//     }

//     setServiceData((prev) => ({
//       ...prev,
//       keyServices: prev.keyServices.filter((_, itemIndex) => itemIndex !== index),
//     }));
//   };

//   const handleServiceTypeChange = (value) => {
//     setIsCompanyDropdownOpen(false);
//     setCompanySearchTerm("");

//     setServiceData((prev) => {
//       const nextCompanies = COMPANY_OPTIONS[value] || [];
//       const keepCompany =
//         value !== "Other" && nextCompanies.includes(prev.company);

//       return {
//         ...prev,
//         service: value,
//         company: keepCompany ? prev.company : "",
//       };
//     });
//   };

//   const resetForm = () => {
//     setCurrentStep(1);
//     setFormData({
//       services: [],
//       bio: "",
//       certificate_url: "",
//     });
//     setLicenseNumber("");
//     resetServiceDraft();
//     setFile(null);
//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }
//   };

//   const buildServicePayload = () => {
//     if (!serviceData.service) {
//       toast.error("Select a service");
//       return null;
//     }

//     if (!serviceData.company.trim()) {
//       toast.error("Select a company");
//       return null;
//     }

//     // if (!serviceData.designation.trim()) {
//     //   toast.error("Designation required");
//     //   return null;
//     // }

//     if (
//       serviceData.fromYear &&
//       serviceData.toYear &&
//       new Date(serviceData.toYear) < new Date(serviceData.fromYear)
//     ) {
//       toast.error("To Date cannot be earlier than From Date");
//       return null;
//     }

//     if (
//       serviceData.numberOfClients &&
//       (isNaN(serviceData.numberOfClients) ||
//         Number(serviceData.numberOfClients) < 0)
//     ) {
//       toast.error("Enter a valid number of clients");
//       return null;
//     }

//     if (
//       !Array.isArray(serviceData.keyServices) ||
//       serviceData.keyServices.length === 0
//     ) {
//       toast.error("Add at least one key service");
//       return null;
//     }

//     for (let index = 0; index < serviceData.keyServices.length; index += 1) {
//       if (!String(serviceData.keyServices[index] || "").trim()) {
//         toast.error(`Key Service point ${index + 1} cannot be empty`);
//         return null;
//       }
//     }

//     return {
//       ...serviceData,
//       company: serviceData.company.trim(),
//       designation: serviceData.designation.trim(),
//       experience: serviceData.experience
//         ? Number(serviceData.experience)
//         : null,
//       fromYear: serviceData.fromYear || "",
//       toYear: serviceData.toYear || "",
//       numberOfClients: serviceData.numberOfClients
//         ? Number(serviceData.numberOfClients)
//         : null,
//       keyServices: serviceData.keyServices.map((item) => item.trim()),
//       license: licenseNumber.trim(),
//       id: Date.now(),
//     };
//   };

//   const appendService = (newService, showSuccessToast = true) => {
//     if (!newService) return false;

//     setFormData((prev) => ({
//       ...prev,
//       services: [...prev.services, newService],
//     }));

//     resetServiceDraft();

//     if (showSuccessToast) {
//       toast.success("Service added");
//     }

//     return true;
//   };

//   const handleAddService = () => {
//     const newService = buildServicePayload();
//     appendService(newService);
//   };

//   const handleContinueStep = () => {
//     const hasDraftService = [
//       serviceData.service,
//       serviceData.company,
//       serviceData.fromYear,
//       serviceData.toYear,
//       serviceData.numberOfClients,
//       ...(serviceData.keyServices || []),
//       serviceData.designation,
//       serviceData.experience,
//     ].some((value) => String(value || "").trim() !== "");

//     let totalServices = formData.services.length;

//     if (hasDraftService) {
//       const newService = buildServicePayload();
//       if (!appendService(newService, false)) return;
//       totalServices += 1;
//     }

//     if (totalServices === 0) {
//       toast.error("Add at least one service");
//       return;
//     }

//     setCurrentStep(2);
//   };

//   const handleRemoveService = (id) => {
//     setFormData((prev) => ({
//       ...prev,
//       services: prev.services.filter((service) => service.id !== id),
//     }));
//   };

//   const validateForm = () => {
//     if (formData.services.length === 0) {
//       toast.error("Add at least one service");
//       return false;
//     }

//     if (!/^\d{7}$/.test(licenseNumber.trim())) {
//       toast.error("IRDAI License No must be exactly 7 digits");
//       return false;
//     }

//     if (!file) {
//       toast.error("Upload certificate image");
//       return false;
//     }

//     return true;
//   };

//   const handleSubmit = () => {
//     if (isSubmitting) return;
//     if (!validateForm()) return;

//     playSuccess();

//     const cleanServices = formData.services.map(({ id, license, ...rest }) => ({
//       ...rest,
//       license: licenseNumber.trim(),
//     }));

//     onContinue({
//       ...formData,
//       services: cleanServices,
//       certificate_file: file,
//     });
//   };

//   const isLicenseValid = /^\d{7}$/.test(licenseNumber.trim());

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
//       <div className="relative w-full max-w-[600px] bg-white shadow-[0_0_8px_2px_rgba(245,158,11,0.25)] rounded-3xl overflow-hidden flex flex-col max-h-[95vh] no-scrollbar">
//         <div className="bg-[#0D4D4D] p-6 text-white shrink-0 cursor-pointer">
//           <button
//             onClick={() => {
//               resetForm();
//               onClose();
//             }}
//             className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 cursor-pointer"
//           >
//             <IoClose size={20} />
//           </button>

//           <div>
//             <Image
//               src="/images/yvity.png"
//               height={100}
//               width={100}
//               alt="Navbar logo"
//             />
//           </div>

//           <h2 className="text-[32px] font-cormorant font-bold rounded-lg">
//             Insurance Advisor Profile
//           </h2>
//           <p className="text-[A9A9A9] text-[16px] font-poppins rounded-lg">
//             Fill your advisor details-this is your public profile
//           </p>
//         </div>

//         <div className="overflow-y-auto pl-[45px] pt-[21px] pr-[55px] flex-1 bg-[#F9F8F6] no-scrollbar">
//           {currentStep === 1 ? (
//             <div className="space-y-4">
//               <button
//                 className="flex items-center gap-2 text-gray-500 text-sm cursor-pointer"
//                 onClick={() => onBack()}
//               >
//                 <HiOutlineArrowLeft /> Change role
//               </button>

//               <div className="bg-[#EBF3F3] border-l-4 border-[#0D4D4D] py-4 pl-[20px] pr-[104px] rounded-lg text-xs text-[#0D4D4D]">
//                 Insurance Advisor profile. This will be your public credibility
//                 profile on YVITY.
//               </div>

//               {formData.services.map((item) => (
//                 <div
//                   key={item.id}
//                   className="bg-white border border-gray-200 rounded-xl shadow-sm relative p-2"
//                 >
//                   <span className="text-[10px] font-bold text-[#0D4D4D] uppercase bg-gray-100 px-2 py-1 rounded mb-2 inline-block">
//                     Added Service
//                   </span>
//                   <h3 className="font-bold text-gray-800">{item.service}</h3>
//                   <p className="text-sm text-gray-600">
//                     {item.company}
//                     {item.fromYear || item.toYear
//                       ? ` • ${item.fromYear || "N/A"} - ${item.toYear || "Present"}`
//                       : ""}
//                     {item.numberOfClients
//                       ? ` • ${item.numberOfClients} clients`
//                       : ""}
//                   </p>
//                   <button
//                     onClick={() => handleRemoveService(item.id)}
//                     className="absolute top-4 right-4 text-red-400 text-xs hover:underline cursor-pointer"
//                   >
//                     Remove
//                   </button>
//                 </div>
//               ))}

//               <div className="bg-[#E8F4F4] px-[16px] py-[24px] rounded-2xl space-y-4">
//                 <div className="flex justify-between items-center">
//                   <label className="text-sm font-bold text-gray-700">
//                     Service Type <span className="text-red-500">*</span>
//                   </label>
//                   <button
//                     onClick={handleAddService}
//                     className="flex items-center gap-1 text-[#0D4D4D] text-xs font-bold px-3 py-1 rounded-md border border-[#C4C4C4] hover:bg-[#0D4D4D] hover:text-white transition-all cursor-pointer"
//                   >
//                     <LuPlus /> Add
//                   </button>
//                 </div>

//                 <div className="flex flex-wrap gap-2">
//                   {SERVICE_TYPE_OPTIONS.map((service) => {
//                     const isSelected = serviceData.service === service;
//                     const isDisabled =
//                       !isSelected && !availableServices.includes(service);

//                     return (
//                       <button
//                         key={service}
//                         type="button"
//                         onClick={() => {
//                           if (isDisabled) return;
//                           handleServiceTypeChange(service);
//                         }}
//                         disabled={isDisabled}
//                         className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${isSelected
//                             ? "border-[#0D4D4D] bg-[#0D4D4D] text-white"
//                             : isDisabled
//                               ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
//                               : "border-[#CFE2E2] bg-white text-[#0D4D4D] hover:border-[#0D4D4D]"
//                           }`}
//                       >
//                         {service}
//                       </button>
//                     );
//                   })}
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-sm font-bold text-gray-700">
//                     Company <span className="text-red-500">*</span>
//                   </label>

//                   {isOtherServiceType ? (
//                     <input
//                       value={serviceData.company}
//                       onChange={(e) =>
//                         setServiceData((prev) => ({
//                           ...prev,
//                           company: e.target.value,
//                         }))
//                       }
//                       className="w-full p-3 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                       placeholder="Enter company name"
//                     />
//                   ) : (
//                     <div className="relative" ref={companyDropdownRef}>
//                       <input
//                         value={
//                           isCompanyDropdownOpen
//                             ? companySearchTerm
//                             : serviceData.company
//                         }
//                         onChange={(e) => {
//                           const value = e.target.value;
//                           setCompanySearchTerm(value);
//                           setServiceData((prev) => ({
//                             ...prev,
//                             company: value,
//                           }));
//                           setIsCompanyDropdownOpen(true);
//                         }}
//                         onFocus={() => {
//                           if (!serviceData.service) return;
//                           setCompanySearchTerm(serviceData.company);
//                           setIsCompanyDropdownOpen(true);
//                         }}
//                         disabled={!serviceData.service}
//                         className={`w-full p-3 pr-10 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20 ${!serviceData.service
//                             ? "cursor-not-allowed opacity-60"
//                             : ""
//                           }`}
//                         placeholder={
//                           serviceData.service
//                             ? "Search or select company"
//                             : "Select service type first"
//                         }
//                       />

//                       <button
//                         type="button"
//                         onClick={() => {
//                           if (!serviceData.service) return;
//                           if (!isCompanyDropdownOpen) {
//                             setCompanySearchTerm("");
//                           }
//                           setIsCompanyDropdownOpen((prev) => !prev);
//                         }}
//                         disabled={!serviceData.service}
//                         className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 cursor-pointer disabled:cursor-not-allowed"
//                       >
//                         <MdKeyboardArrowDown
//                           size={22}
//                           className={`transition-transform ${isCompanyDropdownOpen ? "rotate-180" : ""
//                             }`}
//                         />
//                       </button>

//                       {isCompanyDropdownOpen && serviceData.service && (
//                         <div className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
//                           {filteredCompanyOptions.length ? (
//                             filteredCompanyOptions.map((option) => (
//                               <button
//                                 key={option}
//                                 type="button"
//                                 onClick={() => {
//                                   setServiceData((prev) => ({
//                                     ...prev,
//                                     company: option,
//                                   }));
//                                   setCompanySearchTerm(option);
//                                   setIsCompanyDropdownOpen(false);
//                                 }}
//                                 className="w-full px-5 py-3 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
//                               >
//                                 {option}
//                               </button>
//                             ))
//                           ) : (
//                             <p className="px-5 py-3 text-sm text-gray-400">
//                               No companies found
//                             </p>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                   <div className="space-y-1">
//                     <label className="text-sm font-bold text-gray-700">
//                       From Year
//                     </label>
//                     <input
//                       type="date"
//                       value={serviceData.fromYear}
//                       onChange={(e) =>
//                         setServiceData((prev) => ({
//                           ...prev,
//                           fromYear: e.target.value,
//                         }))
//                       }
//                       className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                     />
//                   </div>

//                   <div className="space-y-1">
//                     <label className="text-sm font-bold text-gray-700">
//                       To Year
//                     </label>
//                     <input
//                       type="date"
//                       value={serviceData.toYear}
//                       onChange={(e) =>
//                         setServiceData((prev) => ({
//                           ...prev,
//                           toYear: e.target.value,
//                         }))
//                       }
//                       className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                     />
//                   </div>
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-sm font-bold text-gray-700">
//                     Number of Clients
//                   </label>
//                   <input
//                     value={serviceData.numberOfClients}
//                     onChange={(e) =>
//                       setServiceData((prev) => ({
//                         ...prev,
//                         numberOfClients: e.target.value.replace(/\D/g, ""),
//                       }))
//                     }
//                     inputMode="numeric"
//                     placeholder="e.g. 250"
//                     className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <label className="text-sm font-bold text-gray-700">
//                     Key Services Offered <span className="text-red-500">*</span>
//                   </label>

//                   <div className="flex flex-col gap-3">
//                     {serviceData.keyServices.map((item, index) => (
//                       <div key={index} className="flex items-center gap-3">
//                         <input
//                           value={item}
//                           onChange={(e) =>
//                             handleKeyServiceChange(index, e.target.value)
//                           }
//                           className="flex-1 p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                           placeholder="e.g. Term Insurance Plans"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => removeKeyServicePoint(index)}
//                           className="p-2 rounded-lg border border-red-100 bg-red-50 text-red-400 hover:text-red-600 transition-all shrink-0 cursor-pointer"
//                         >
//                           <IoClose size={18} />
//                         </button>
//                       </div>
//                     ))}
//                   </div>

//                   <button
//                     type="button"
//                     onClick={addKeyServicePoint}
//                     className="flex items-center gap-2 text-[#0D6060] font-bold text-base mt-1 w-fit hover:opacity-80 transition-opacity cursor-pointer"
//                   >
//                     <LuPlus size={14} />
//                     Add Point
//                   </button>
//                 </div>
//               </div>
//               {/* <div className="space-y-1 mb-4">
//                   <label className="text-sm font-bold text-gray-700">
//                     Designation / Title <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="e.g. Senior LIC Advisor, Chief Life Planner"
//                     value={serviceData.designation}
//                     onChange={(e) =>
//                       setServiceData((prev) => ({
//                         ...prev,
//                         designation: e.target.value,
//                       }))
//                     }
//                     className="w-full p-3 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                   />
//                 </div> */}
//             </div>
//           ) : (
//             <div className="space-y-4">
//               <button
//                 type="button"
//                 onClick={() => setCurrentStep(1)}
//                 className="flex items-center gap-2 text-[#0D4D4D] text-sm font-medium cursor-pointer"
//               >
//                 <HiOutlineArrowLeft /> Back
//               </button>

//               <div className="bg-[#E8F4F4] px-[16px] py-[24px] rounded-2xl">
//                 <div className="space-y-1">
//                   <label className="text-sm font-bold text-gray-700">
//                     IRDAI License No.
//                   </label>

//                   <div className="relative">
//                     <input
//                       value={licenseNumber}
//                       onChange={(e) => {
//                         const value = e.target.value.replace(/[^0-9]/g, "");
//                         setLicenseNumber(value);
//                       }}
//                       onKeyPress={(e) => {
//                         if (!/[0-9]/.test(e.key)) {
//                           e.preventDefault();
//                         }
//                       }}
//                       type="text"
//                       placeholder="e.g. 1234567"
//                       inputMode="numeric"
//                       maxLength="7"
//                       className={`w-full p-3 pr-10 rounded-xl border bg-white outline-none transition-all duration-300 ease-in-out ${isLicenseValid
//                           ? "border-green-500"
//                           : licenseNumber
//                             ? "border-red-400"
//                             : "border-gray-200"
//                         } focus:ring-2 focus:ring-green-400/20`}
//                     />

//                     <div
//                       className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 transform transition-all duration-300 ease-in-out ${isLicenseValid
//                           ? "opacity-100 scale-100"
//                           : "opacity-0 scale-75"
//                         }`}
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className="h-5 w-5 text-green-500"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                         strokeWidth={3}
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           d="M5 13l4 4L19 7"
//                         />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <p className="text-[#374151] text-base text-[clamp(12px,1.5vw,16px)] font-normal font-poppins leading-normal">
//                 Upload IRDAI Certificate
//               </p>

//               <div className="px-3 sm:px-5 pt-6 sm:pt-[29px] pb-6 sm:pb-[23px] flex flex-col gap-4 rounded-lg border border-[#E6E6E6] bg-[#F8F6F1]">
//                 <p className="text-[#6B7280] text-[clamp(8px,1vw,12px)] font-normal font-poppins leading-[20px]">
//                   Upload a single screenshot or image of your IRDAI license. It
//                   should show all your registered companies and details.
//                 </p>

//                 <p className="py-[10px] pr-[14px] pl-[20px] text-[#6B7280] text-[clamp(8px,1vw,12px)] font-normal font-poppins leading-[20px] rounded-lg border-l-[3px] border-l-[#0D6060] bg-[#E8F4F4]">
//                   Take a screenshot from the IRDAI website showing your license
//                   details. One image is sufficient - it will show all companies
//                   registered under your license.
//                 </p>

//                 <div
//                   className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition ${file
//                       ? "border-green-400 bg-green-50"
//                       : "border-gray-300 bg-white"
//                     }`}
//                   onClick={() => fileInputRef.current?.click()}
//                 >
//                   <input
//                     ref={fileInputRef}
//                     type="file"
//                     className="hidden"
//                     accept=".png,.jpg,.jpeg,.pdf"
//                     onChange={(e) => {
//                       const selectedFile = e.target.files?.[0];
//                       if (!selectedFile) return;

//                       const validTypes = [
//                         "image/jpeg",
//                         "image/png",
//                         "application/pdf",
//                       ];

//                       if (!validTypes.includes(selectedFile.type)) {
//                         toast.error("Only JPG, PNG, or PDF files are allowed");
//                         return;
//                       }

//                       if (selectedFile.size > 5 * 1024 * 1024) {
//                         toast.error("File size must be under 5MB");
//                         return;
//                       }

//                       setFile(selectedFile);
//                       toast.success("Certificate Uploaded Successfully");
//                     }}
//                   />

//                   {!file ? (
//                     <>
//                       <IoCloudUploadOutline
//                         size={36}
//                         className="text-gray-400 mb-2"
//                       />
//                       <p className="font-semibold text-gray-700">
//                         Tap to upload certificate
//                       </p>
//                       <p className="text-xs text-gray-400 mt-1">
//                         IRDAI license screenshot • JPG, PNG • Max 5MB
//                       </p>
//                     </>
//                   ) : (
//                     <div className="flex items-center gap-2 text-green-600 font-semibold">
//                       Certificate Uploaded Successfully
//                     </div>
//                   )}
//                 </div>

//                 <p className="text-[#6B7280] text-center text-xs sm:text-[14px] font-normal font-poppins leading-[20px] sm:leading-[24px]">
//                   Click to simulate upload
//                 </p>

//                 {file && (
//                   <div className="mt-4 p-4 bg-white border rounded-xl flex items-center justify-between">
//                     <div>
//                       <p className="text-sm font-semibold text-gray-700 truncate">
//                         {file.name}
//                       </p>
//                       <p className="text-xs text-gray-500">
//                         {(file.size / 1024 / 1024).toFixed(2)} MB
//                       </p>
//                     </div>

//                     <button
//                       onClick={() => {
//                         setFile(null);
//                         if (fileInputRef.current) {
//                           fileInputRef.current.value = "";
//                         }
//                       }}
//                       className="text-red-500 text-sm font-semibold hover:underline cursor-pointer"
//                     >
//                       Remove
//                     </button>
//                   </div>
//                 )}
//               </div>

//               <div className="space-y-1">
//                 <label className="text-[#374151] text-[clamp(12px,1.5vw,16px)] font-medium bg-[#F7F4ED] font-poppins leading-normal mb-2">
//                   Short Bio
//                 </label>
//                 <textarea
//                   value={formData.bio}
//                   onChange={(e) =>
//                     setFormData((prev) => ({
//                       ...prev,
//                       bio: e.target.value,
//                     }))
//                   }
//                   placeholder="e.g. 10+ years helping families secure their future with life and health insurance..."
//                   className="w-full p-3 rounded-xl border border-[#E6E6E6] min-h-[100px] bg-[#FDFCFB] text-[#6B7280] text-[clamp(10px,1vw,14px)] font-normal font-poppins leading-[24px] outline-none focus:ring-2 ring-[#0D4D4D]/20"
//                 />
//               </div>
//             </div>
//           )}
//         </div>

//         <div className="p-6 bg-white shrink-0 border-t">
//           <button
//             type="button"
//             disabled={
//               currentStep === 2 &&
//               (!file || !isLicenseValid || isSubmitting)
//             }
//             className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all ${currentStep === 1 || (file && isLicenseValid && !isSubmitting)
//                 ? "bg-[#F39C12] hover:bg-[#E67E22] text-white cursor-pointer"
//                 : "bg-gray-300 text-gray-500 cursor-not-allowed"
//               }`}
//             onClick={currentStep === 1 ? handleContinueStep : handleSubmit}
//           >
//             {currentStep === 1
//               ? "Continue"
//               : isSubmitting
//                 ? "Submitting..."
//                 : "Submit for Review"}{" "}
//             <HiOutlineArrowRight />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdvisorFormModal;
import React, { useEffect, useRef, useState } from "react";
import { IoClose, IoCloudUploadOutline } from "react-icons/io5";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi";
import { LuPlus } from "react-icons/lu";
import { MdKeyboardArrowDown } from "react-icons/md";
import Image from "next/image";
import toast from "react-hot-toast";

const SERVICE_TYPE_OPTIONS = [
  "Life Insurance",
  "Health Insurance",
  "General Insurance",
  "Other",
];

const COMPANY_OPTIONS = {
  "Life Insurance": [
    "Life Insurance Corporation of India (LIC)",
    "HDFC Life Insurance",
    "SBI Life Insurance",
    "ICICI Prudential Life Insurance",
    "Max Life Insurance",
    "Tata AIA Life Insurance",
    "Bajaj Allianz Life Insurance",
    "Kotak Mahindra Life Insurance",
    "Aditya Birla Sun Life Insurance",
    "PNB MetLife India Insurance",
    "Canara HSBC Life Insurance",
    "IndiaFirst Life Insurance",
    "Edelweiss Tokio Life Insurance",
    "Ageas Federal Life Insurance",
    "Aviva Life Insurance",
    "Bharti AXA Life Insurance",
    "Bandhan Life Insurance",
  ],
  "Health Insurance": [
    "Star Health and Allied Insurance",
    "Niva Bupa Health Insurance",
    "Care Health Insurance",
    "Aditya Birla Health Insurance",
    "ManipalCigna Health Insurance",
    "Galaxy Health Insurance",
  ],
  "General Insurance": [
    "New India Assurance",
    "United India Insurance",
    "Oriental Insurance Company",
    "National Insurance Company",
    "ICICI Lombard General Insurance",
    "Bajaj Allianz General Insurance",
    "Tata AIG General Insurance",
    "HDFC ERGO General Insurance",
    "Reliance General Insurance",
    "IFFCO Tokio General Insurance",
    "Cholamandalam MS General Insurance",
    "Future Generali India Insurance",
    "Go Digit General Insurance",
    "ACKO General Insurance",
    "Universal Sompo General Insurance",
    "Raheja QBE General Insurance",
    "SBI General Insurance",
    "Shriram General Insurance",
    "Magma HDI General Insurance",
    "Navi General Insurance",
    "Zuno General Insurance",
  ],
};

const createInitialServices = (services = []) =>
  services.map((service, index) => ({
    ...service,
    id: service.id ?? Date.now() + index,
  }));

const createEmptyServiceDraft = () => ({
  service: "",
  company: "",
  experience: "",
  fromYear: "",
  toYear: "",
  isCurrentlyWorking: false, // NEW
  numberOfClients: "",
  keyServices: [""],
  designation: "",
});

const AdvisorFormModal = ({
  isOpen,
  onClose,
  onContinue,
  onBack,
  form,
  isSubmitting = false,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [file, setFile] = useState(() => form?.certificate_file || null);
  const [formData, setFormData] = useState(() => ({
    services: createInitialServices(form?.services || []),
    bio: form?.bio || "",
    certificate_url: form?.certificate_url || "",
  }));
  const [licenseNumber, setLicenseNumber] = useState(
    () => form?.services?.[0]?.license || ""
  );
  const [serviceData, setServiceData] = useState(createEmptyServiceDraft);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState("");

  const companyDropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const soundsRef = useRef({});

  const companyOptions = COMPANY_OPTIONS[serviceData.service] || [];
  const isOtherServiceType = serviceData.service === "Other";
  const filteredCompanyOptions = companyOptions.filter((option) =>
    option.toLowerCase().includes(companySearchTerm.trim().toLowerCase())
  );

  const availableServices = SERVICE_TYPE_OPTIONS.filter(
    (service) =>
      !formData.services.some(
        (addedService) =>
          addedService.service === service && addedService.service !== "Other"
      )
  );

  useEffect(() => {
    soundsRef.current = {
      success: new Audio("/sounds/success.mp3"),
    };
  }, []);

  useEffect(() => {
    if (!isCompanyDropdownOpen) return;

    const handleClickOutside = (event) => {
      if (
        companyDropdownRef.current &&
        !companyDropdownRef.current.contains(event.target)
      ) {
        setIsCompanyDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isCompanyDropdownOpen]);

  const playSuccess = () => {
    const sound = soundsRef.current.success;
    if (!sound) return;

    sound.currentTime = 0;
    sound.volume = 0.5;
    sound.play().catch(() => { });
  };

  const resetServiceDraft = () => {
    setServiceData(createEmptyServiceDraft());
    setIsCompanyDropdownOpen(false);
    setCompanySearchTerm("");
  };

  const handleKeyServiceChange = (index, value) => {
    setServiceData((prev) => {
      const nextKeyServices = [...prev.keyServices];
      nextKeyServices[index] = value;

      return {
        ...prev,
        keyServices: nextKeyServices,
      };
    });
  };

  const addKeyServicePoint = () => {
    if (serviceData.keyServices.some((item) => !String(item || "").trim())) {
      toast.error("Fill existing point before adding new");
      return;
    }

    setServiceData((prev) => ({
      ...prev,
      keyServices: [...prev.keyServices, ""],
    }));
  };

  const removeKeyServicePoint = (index) => {
    if (serviceData.keyServices.length === 1) {
      toast.error("At least one key service is required");
      return;
    }

    setServiceData((prev) => ({
      ...prev,
      keyServices: prev.keyServices.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleServiceTypeChange = (value) => {
    setIsCompanyDropdownOpen(false);
    setCompanySearchTerm("");

    setServiceData((prev) => {
      const nextCompanies = COMPANY_OPTIONS[value] || [];
      const keepCompany =
        value !== "Other" && nextCompanies.includes(prev.company);

      return {
        ...prev,
        service: value,
        company: keepCompany ? prev.company : "",
      };
    });
  };

  const resetForm = () => {
    setCurrentStep(1);
    setFormData({
      services: [],
      bio: "",
      certificate_url: "",
    });
    setLicenseNumber("");
    resetServiceDraft();
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const buildServicePayload = () => {
    if (!serviceData.service) {
      toast.error("Select a service");
      return null;
    }

    if (!serviceData.company.trim()) {
      toast.error("Select a company");
      return null;
    }

    // NEW: Skip toYear validation if currently working
    if (
      !serviceData.isCurrentlyWorking &&
      serviceData.fromYear &&
      serviceData.toYear &&
      new Date(serviceData.toYear) < new Date(serviceData.fromYear)
    ) {
      toast.error("To Date cannot be earlier than From Date");
      return null;
    }

    if (
      serviceData.numberOfClients &&
      (isNaN(serviceData.numberOfClients) ||
        Number(serviceData.numberOfClients) < 0)
    ) {
      toast.error("Enter a valid number of clients");
      return null;
    }

    if (
      !Array.isArray(serviceData.keyServices) ||
      serviceData.keyServices.length === 0
    ) {
      toast.error("Add at least one key service");
      return null;
    }

    for (let index = 0; index < serviceData.keyServices.length; index += 1) {
      if (!String(serviceData.keyServices[index] || "").trim()) {
        toast.error(`Key Service point ${index + 1} cannot be empty`);
        return null;
      }
    }

    return {
      ...serviceData,
      company: serviceData.company.trim(),
      designation: serviceData.designation.trim(),
      experience: serviceData.experience
        ? Number(serviceData.experience)
        : null,
      fromYear: serviceData.fromYear || "",
      // NEW: Set toYear to null if currently working
      toYear: serviceData.isCurrentlyWorking ? null : (serviceData.toYear || ""),
      numberOfClients: serviceData.numberOfClients
        ? Number(serviceData.numberOfClients)
        : null,
      keyServices: serviceData.keyServices.map((item) => item.trim()),
      license: licenseNumber.trim(),
      id: Date.now(),
    };
  };

  const appendService = (newService, showSuccessToast = true) => {
    if (!newService) return false;

    setFormData((prev) => ({
      ...prev,
      services: [...prev.services, newService],
    }));

    resetServiceDraft();

    if (showSuccessToast) {
      toast.success("Service added");
    }

    return true;
  };

  const handleAddService = () => {
    const newService = buildServicePayload();
    appendService(newService);
  };

  const handleContinueStep = () => {
    const hasDraftService = [
      serviceData.service,
      serviceData.company,
      serviceData.fromYear,
      serviceData.toYear,
      serviceData.numberOfClients,
      ...(serviceData.keyServices || []),
      serviceData.designation,
      serviceData.experience,
    ].some((value) => String(value || "").trim() !== "");

    let totalServices = formData.services.length;

    if (hasDraftService) {
      const newService = buildServicePayload();
      if (!appendService(newService, false)) return;
      totalServices += 1;
    }

    if (totalServices === 0) {
      toast.error("Add at least one service");
      return;
    }

    setCurrentStep(2);
  };

  const handleRemoveService = (id) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.filter((service) => service.id !== id),
    }));
  };

  const validateForm = () => {
    if (formData.services.length === 0) {
      toast.error("Add at least one service");
      return false;
    }

    if (!/^\d{7}$/.test(licenseNumber.trim())) {
      toast.error("IRDAI License No must be exactly 7 digits");
      return false;
    }

    if (!file) {
      toast.error("Upload certificate image");
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (isSubmitting) return;
    if (!validateForm()) return;

    playSuccess();

    const cleanServices = formData.services.map(({ id, license, ...rest }) => ({
      ...rest,
      license: licenseNumber.trim(),
    }));

    onContinue({
      ...formData,
      services: cleanServices,
      certificate_file: file,
    });
  };

  const isLicenseValid = /^\d{7}$/.test(licenseNumber.trim());

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[600px] bg-white shadow-[0_0_8px_2px_rgba(245,158,11,0.25)] rounded-3xl overflow-hidden flex flex-col max-h-[95vh] no-scrollbar">
        <div className="bg-[#0D4D4D] p-6 text-white shrink-0 cursor-pointer">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 cursor-pointer"
          >
            <IoClose size={20} />
          </button>

          <div>
            <Image
              src="/images/yvity.png"
              height={100}
              width={100}
              alt="Navbar logo"
            />
          </div>

          <h2 className="text-[32px] font-cormorant font-bold rounded-lg">
            Insurance Advisor Profile
          </h2>
          <p className="text-[A9A9A9] text-[16px] font-poppins rounded-lg">
            Fill your advisor details-this is your public profile
          </p>
        </div>

        <div className="overflow-y-auto pl-[45px] pt-[21px] pr-[55px] flex-1 bg-[#F9F8F6] no-scrollbar">
          {currentStep === 1 ? (
            <div className="space-y-4">
              <button
                className="flex items-center gap-2 text-gray-500 text-sm cursor-pointer"
                onClick={() => onBack()}
              >
                <HiOutlineArrowLeft /> Change role
              </button>

              <div className="bg-[#EBF3F3] border-l-4 border-[#0D4D4D] py-4 pl-[20px] pr-[104px] rounded-lg text-xs text-[#0D4D4D]">
                Insurance Advisor profile. This will be your public credibility
                profile on YVITY.
              </div>

              {formData.services.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-xl shadow-sm relative p-2"
                >
                  <span className="text-[10px] font-bold text-[#0D4D4D] uppercase bg-gray-100 px-2 py-1 rounded mb-2 inline-block">
                    Added Service
                  </span>
                  <h3 className="font-bold text-gray-800">{item.service}</h3>
                  <p className="text-sm text-gray-600">
                    {item.company}
                    {item.fromYear || item.toYear
                      ? ` • ${item.fromYear || "N/A"} - ${item.toYear || "Present"}`
                      : ""}
                    {item.numberOfClients
                      ? ` • ${item.numberOfClients} clients`
                      : ""}
                  </p>
                  <button
                    onClick={() => handleRemoveService(item.id)}
                    className="absolute top-4 right-4 text-red-400 text-xs hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="bg-[#E8F4F4] px-[16px] py-[24px] rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-bold text-gray-700">
                    Service Type <span className="text-red-500">*</span>
                  </label>
                  <button
                    onClick={handleAddService}
                    className="flex items-center gap-1 text-[#0D4D4D] text-xs font-bold px-3 py-1 rounded-md border border-[#C4C4C4] hover:bg-[#0D4D4D] hover:text-white transition-all cursor-pointer"
                  >
                    <LuPlus /> Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SERVICE_TYPE_OPTIONS.map((service) => {
                    const isSelected = serviceData.service === service;
                    const isDisabled =
                      !isSelected && !availableServices.includes(service);

                    return (
                      <button
                        key={service}
                        type="button"
                        onClick={() => {
                          if (isDisabled) return;
                          handleServiceTypeChange(service);
                        }}
                        disabled={isDisabled}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${isSelected
                          ? "border-[#0D4D4D] bg-[#0D4D4D] text-white"
                          : isDisabled
                            ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                            : "border-[#CFE2E2] bg-white text-[#0D4D4D] hover:border-[#0D4D4D]"
                          }`}
                      >
                        {service}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-700">
                    Company <span className="text-red-500">*</span>
                  </label>

                  {isOtherServiceType ? (
                    <input
                      value={serviceData.company}
                      onChange={(e) =>
                        setServiceData((prev) => ({
                          ...prev,
                          company: e.target.value,
                        }))
                      }
                      className="w-full p-3 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20"
                      placeholder="Enter company name"
                    />
                  ) : (
                    <div className="relative" ref={companyDropdownRef}>
                      <input
                        value={
                          isCompanyDropdownOpen
                            ? companySearchTerm
                            : serviceData.company
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          setCompanySearchTerm(value);
                          setServiceData((prev) => ({
                            ...prev,
                            company: value,
                          }));
                          setIsCompanyDropdownOpen(true);
                        }}
                        onFocus={() => {
                          if (!serviceData.service) return;
                          setCompanySearchTerm(serviceData.company);
                          setIsCompanyDropdownOpen(true);
                        }}
                        disabled={!serviceData.service}
                        className={`w-full p-3 pr-10 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20 ${!serviceData.service
                          ? "cursor-not-allowed opacity-60"
                          : ""
                          }`}
                        placeholder={
                          serviceData.service
                            ? "Search or select company"
                            : "Select service type first"
                        }
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (!serviceData.service) return;
                          if (!isCompanyDropdownOpen) {
                            setCompanySearchTerm("");
                          }
                          setIsCompanyDropdownOpen((prev) => !prev);
                        }}
                        disabled={!serviceData.service}
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <MdKeyboardArrowDown
                          size={22}
                          className={`transition-transform ${isCompanyDropdownOpen ? "rotate-180" : ""
                            }`}
                        />
                      </button>

                      {isCompanyDropdownOpen && serviceData.service && (
                        <div className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
                          {filteredCompanyOptions.length ? (
                            filteredCompanyOptions.map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setServiceData((prev) => ({
                                    ...prev,
                                    company: option,
                                  }));
                                  setCompanySearchTerm(option);
                                  setIsCompanyDropdownOpen(false);
                                }}
                                className="w-full px-5 py-3 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                              >
                                {option}
                              </button>
                            ))
                          ) : (
                            <p className="px-5 py-3 text-sm text-gray-400">
                              No companies found
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-gray-700">
                      From Year
                    </label>
                    <input
                      type="date"
                      value={serviceData.fromYear}
                      onChange={(e) =>
                        setServiceData((prev) => ({
                          ...prev,
                          fromYear: e.target.value,
                        }))
                      }
                      className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-bold text-gray-700">
                      To Year
                    </label>
                    {/* NEW: Disable and clear value if currently working */}
                    <input
                      type="date"
                      value={serviceData.isCurrentlyWorking ? "" : serviceData.toYear}
                      disabled={serviceData.isCurrentlyWorking}
                      onChange={(e) =>
                        setServiceData((prev) => ({
                          ...prev,
                          toYear: e.target.value,
                        }))
                      }
                      className={`w-full p-3 rounded-xl border border-gray-200 outline-none transition-all ${serviceData.isCurrentlyWorking
                          ? "bg-slate-100 cursor-not-allowed text-gray-400"
                          : "bg-white focus:ring-2 ring-[#0D4D4D]/20"
                        }`}
                    />
                  </div>
                </div>

                {/* NEW: Currently Working Checkbox */}
                <div className="flex items-center gap-2 mt-2 mb-1">
                  <input
                    type="checkbox"
                    id="draftCurrentlyWorking"
                    checked={serviceData.isCurrentlyWorking}
                    onChange={(e) =>
                      setServiceData((prev) => ({
                        ...prev,
                        isCurrentlyWorking: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-[#0D6060] bg-gray-100 border-gray-300 rounded focus:ring-[#0D6060] cursor-pointer"
                  />
                  <label
                    htmlFor="draftCurrentlyWorking"
                    className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                  >
                    Currently working here / Ongoing
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-700">
                    Number of Clients
                  </label>
                  <input
                    value={serviceData.numberOfClients}
                    onChange={(e) =>
                      setServiceData((prev) => ({
                        ...prev,
                        numberOfClients: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                    inputMode="numeric"
                    placeholder="e.g. 250"
                    className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">
                    Key Services Offered <span className="text-red-500">*</span>
                  </label>

                  <div className="flex flex-col gap-3">
                    {serviceData.keyServices.map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <input
                          value={item}
                          onChange={(e) =>
                            handleKeyServiceChange(index, e.target.value)
                          }
                          className="flex-1 p-3 rounded-xl border border-gray-200 bg-white outline-none focus:ring-2 ring-[#0D4D4D]/20"
                          placeholder="e.g. Term Insurance Plans"
                        />
                        <button
                          type="button"
                          onClick={() => removeKeyServicePoint(index)}
                          className="p-2 rounded-lg border border-red-100 bg-red-50 text-red-400 hover:text-red-600 transition-all shrink-0 cursor-pointer"
                        >
                          <IoClose size={18} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addKeyServicePoint}
                    className="flex items-center gap-2 text-[#0D6060] font-bold text-base mt-1 w-fit hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <LuPlus size={14} />
                    Add Point
                  </button>
                </div>
              </div>
              {/* <div className="space-y-1 mb-4">
                  <label className="text-sm font-bold text-gray-700">
                    Designation / Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior LIC Advisor, Chief Life Planner"
                    value={serviceData.designation}
                    onChange={(e) =>
                      setServiceData((prev) => ({
                        ...prev,
                        designation: e.target.value,
                      }))
                    }
                    className="w-full p-3 rounded-xl border border-gray-200 bg-[#F8F6F1] outline-none focus:ring-2 ring-[#0D4D4D]/20"
                  />
                </div> */}
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="flex items-center gap-2 text-[#0D4D4D] text-sm font-medium cursor-pointer"
              >
                <HiOutlineArrowLeft /> Back
              </button>

              <div className="bg-[#E8F4F4] px-[16px] py-[24px] rounded-2xl">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-gray-700">
                    IRDAI License No.
                  </label>

                  <div className="relative">
                    <input
                      value={licenseNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "");
                        setLicenseNumber(value);
                      }}
                      onKeyPress={(e) => {
                        if (!/[0-9]/.test(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      type="text"
                      placeholder="e.g. 1234567"
                      inputMode="numeric"
                      maxLength="7"
                      className={`w-full p-3 pr-10 rounded-xl border bg-white outline-none transition-all duration-300 ease-in-out ${isLicenseValid
                        ? "border-green-500"
                        : licenseNumber
                          ? "border-red-400"
                          : "border-gray-200"
                        } focus:ring-2 focus:ring-green-400/20`}
                    />

                    <div
                      className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 transform transition-all duration-300 ease-in-out ${isLicenseValid
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-75"
                        }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 text-green-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[#374151] text-base text-[clamp(12px,1.5vw,16px)] font-normal font-poppins leading-normal">
                Upload IRDAI Certificate
              </p>

              <div className="px-3 sm:px-5 pt-6 sm:pt-[29px] pb-6 sm:pb-[23px] flex flex-col gap-4 rounded-lg border border-[#E6E6E6] bg-[#F8F6F1]">
                <p className="text-[#6B7280] text-[clamp(8px,1vw,12px)] font-normal font-poppins leading-[20px]">
                  Upload a single screenshot or image of your IRDAI license. It
                  should show all your registered companies and details.
                </p>

                <p className="py-[10px] pr-[14px] pl-[20px] text-[#6B7280] text-[clamp(8px,1vw,12px)] font-normal font-poppins leading-[20px] rounded-lg border-l-[3px] border-l-[#0D6060] bg-[#E8F4F4]">
                  Take a screenshot from the IRDAI website showing your license
                  details. One image is sufficient - it will show all companies
                  registered under your license.
                </p>

                <div
                  className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition ${file
                    ? "border-green-400 bg-green-50"
                    : "border-gray-300 bg-white"
                    }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".png,.jpg,.jpeg,.pdf"
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0];
                      if (!selectedFile) return;

                      const validTypes = [
                        "image/jpeg",
                        "image/png",
                        "application/pdf",
                      ];

                      if (!validTypes.includes(selectedFile.type)) {
                        toast.error("Only JPG, PNG, or PDF files are allowed");
                        return;
                      }

                      if (selectedFile.size > 5 * 1024 * 1024) {
                        toast.error("File size must be under 5MB");
                        return;
                      }

                      setFile(selectedFile);
                      toast.success("Certificate Uploaded Successfully");
                    }}
                  />

                  {!file ? (
                    <>
                      <IoCloudUploadOutline
                        size={36}
                        className="text-gray-400 mb-2"
                      />
                      <p className="font-semibold text-gray-700">
                        Tap to upload certificate
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        IRDAI license screenshot • JPG, PNG • Max 5MB
                      </p>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                      Certificate Uploaded Successfully
                    </div>
                  )}
                </div>

                <p className="text-[#6B7280] text-center text-xs sm:text-[14px] font-normal font-poppins leading-[20px] sm:leading-[24px]">
                  Click to simulate upload
                </p>

                {file && (
                  <div className="mt-4 p-4 bg-white border rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-700 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="text-red-500 text-sm font-semibold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[#374151] text-[clamp(12px,1.5vw,16px)] font-medium bg-[#F7F4ED] font-poppins leading-normal mb-2">
                  Short Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bio: e.target.value,
                    }))
                  }
                  placeholder="e.g. 10+ years helping families secure their future with life and health insurance..."
                  className="w-full p-3 rounded-xl border border-[#E6E6E6] min-h-[100px] bg-[#FDFCFB] text-[#6B7280] text-[clamp(10px,1vw,14px)] font-normal font-poppins leading-[24px] outline-none focus:ring-2 ring-[#0D4D4D]/20"
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-white shrink-0 border-t">
          <button
            type="button"
            disabled={
              currentStep === 2 &&
              (!file || !isLicenseValid || isSubmitting)
            }
            className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all ${currentStep === 1 || (file && isLicenseValid && !isSubmitting)
              ? "bg-[#F39C12] hover:bg-[#E67E22] text-white cursor-pointer"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            onClick={currentStep === 1 ? handleContinueStep : handleSubmit}
          >
            {currentStep === 1
              ? "Continue"
              : isSubmitting
                ? "Submitting..."
                : "Submit for Review"}{" "}
            <HiOutlineArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvisorFormModal;