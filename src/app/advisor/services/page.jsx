

"use client";
import { ModalWrapper } from "@/app/components/layout/ModalWrapper";
import ServiceSection from "@/components/features/advisor/services/ServiceSection";
import { useModal } from "@/context/ModalContext";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaCross, FaMehBlank, FaPlus } from "react-icons/fa";
import { FaPencil, FaShield } from "react-icons/fa6";
import { HiPlus } from "react-icons/hi";
import { HiOutlineBuildingLibrary } from "react-icons/hi2";
import { LuClockAlert } from "react-icons/lu";
import { MdClose, MdKeyboardArrowDown } from "react-icons/md";
const API = "/api/advisor/services";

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

const getEmptyForm = () => ({
  serviceType: "",
  company: "",
  companyLogoUrl: "",
  experience: "",
  fromYear: "",
  toYear: "",
  isCurrentlyWorking: false, // NEW: Added checkbox state
  numberOfClients: "",
  numberOfClimes: "",
  services: [""],
  shortSummary: "",
});

const initialServices = [
  {
    title: "Life Insurance",
    company: "LIC of India",
    experience: "14+ years experience",
    services: [
      "Term Insurance Plans",
      "Endowment & Money Back",
      "Child Education Plans",
      "Pension & Retirement Plans",
    ],
  },
];

const normalizeDateInputValue = (value) => {
  if (!value) return "";
  const trimmed = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}-01-01`;
  }

  const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
};

export default function Page() {
  const [isOpen, setOpen] = useState(false);
  const [isEdit, setEdit] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLogoUploading, setIsLogoUploading] = useState(false);

  const [form, setForm] = useState(getEmptyForm());
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState("");
  const companyDropdownRef = useRef(null);
  const companyLogoInputRef = useRef(null);
  const companyOptions = COMPANY_OPTIONS[form.serviceType] || [];
  const isOtherServiceType = form.serviceType === "Other";
  const filteredCompanyOptions = companyOptions.filter((option) =>
    option.toLowerCase().includes(companySearchTerm.trim().toLowerCase())
  );

  const validateForm = () => {
    if (!form.serviceType.trim()) {
      toast.error("Service Type is required");
      return false;
    }

    if (!form.company.trim()) {
      toast.error("Company is required");
      return false;
    }

    // NEW: Only validate To Date if not currently working
    if (
      !form.isCurrentlyWorking &&
      form.fromYear &&
      form.toYear &&
      new Date(form.toYear) < new Date(form.fromYear)
    ) {
      toast.error("To Date cannot be earlier than From Date");
      return false;
    }

    if (
      form.numberOfClients &&
      (isNaN(form.numberOfClients) || Number(form.numberOfClients) < 0)
    ) {
      toast.error("Enter a valid number of clients");
      return false;
    }

    if (
      form.numberOfClimes &&
      (isNaN(form.numberOfClimes) || Number(form.numberOfClimes) < 0)
    ) {
      toast.error("Enter a valid number of climes");
      return false;
    }

    if (!form.services.length) {
      toast.error("Add at least one service");
      return false;
    }

    for (let i = 0; i < form.services.length; i++) {
      if (!form.services[i].trim()) {
        toast.error(`Key Service point ${i + 1} cannot be empty`);
        return false;
      }
    }

    return true;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleServiceTypeChange = (value) => {
    setIsCompanyDropdownOpen(false);
    setCompanySearchTerm("");

    setForm((prev) => {
      const nextCompanies = COMPANY_OPTIONS[value] || [];
      const keepCompany =
        value !== "Other" && nextCompanies.includes(prev.company);

      return {
        ...prev,
        serviceType: value,
        company: keepCompany ? prev.company : "",
      };
    });
  };

  const handleServiceChange = (index, value) => {
    const updated = [...form.services];
    updated[index] = value;
    setForm((prev) => ({ ...prev, services: updated }));
  };

  const uploadCompanyLogo = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      setIsLogoUploading(true);
      const uploadFormData = new FormData();
      uploadFormData.append("image", file);

      const res = await fetch("/api/advisor/services/logo", {
        method: "POST",
        body: uploadFormData,
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to upload company logo");
      }

      handleChange("companyLogoUrl", result.data.company_logo_url);
      toast.success("Company logo uploaded successfully");
    } catch (error) {
      toast.error(error.message || "Failed to upload company logo");
    } finally {
      setIsLogoUploading(false);
      if (companyLogoInputRef.current) {
        companyLogoInputRef.current.value = "";
      }
    }
  };

  const { trigger, clearTrigger } = useModal();

  const [isService, setIsService] = useState(false);
  const closeAddServiceModal = () => {
    setIsCompanyDropdownOpen(false);
    setCompanySearchTerm("");
    setIsService(false);
    setForm(getEmptyForm());
  };

  const closeEditServiceModal = () => {
    setIsCompanyDropdownOpen(false);
    setCompanySearchTerm("");
    setEdit(false);
    setEditId(null);
    setForm(getEmptyForm());
  };

  useEffect(() => {
    if (trigger === "ADD_SERVICE") {
      setIsCompanyDropdownOpen(false);
      setCompanySearchTerm("");
      setForm(getEmptyForm());
      setIsService(true);
      clearTrigger();
    }
  }, [trigger, clearTrigger]);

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

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      // NEW: Prepare payload, setting toYear to null if working currently
      const payload = { ...form };
      if (payload.isCurrentlyWorking) {
        payload.toYear = null;
      }

      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      toast.success("Service added successfully!");

      closeAddServiceModal();

      fetchServices();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const [servicesList, setServicesList] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      const res = await fetch(API);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setServicesList(data.services);
    } catch (err) {
      toast.error("Failed to load services");
    } finally {
      setLoadingServices(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const addServicePoint = () => {
    if (form.services.some((s) => !s.trim())) {
      toast.error("Fill existing service before adding new");
      return;
    }

    setForm((prev) => ({
      ...prev,
      services: [...prev.services, ""],
    }));
  };

  const removeServicePoint = (index) => {
    if (form.services.length === 1) {
      toast.error("At least one service is required");
      return;
    }

    const updated = [...form.services];
    updated.splice(index, 1);

    setForm((prev) => ({
      ...prev,
      services: updated,
    }));
  };

  const validateEditServiceForm = () => validateForm();

  const handleEditSubmit = async () => {
    if (!validateEditServiceForm()) return;

    if (isUpdating) return;

    try {
      setIsUpdating(true);

      // NEW: Prepare payload, setting toYear to null if working currently
      const payload = { ...form };
      if (payload.isCurrentlyWorking) {
        payload.toYear = null;
      }

      const res = await fetch(`/api/advisor/services/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      toast.success("Updated successfully");
      closeEditServiceModal();

      fetchServices();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      const res = await fetch(`/api/advisor/services/${deleteId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      toast.success("Deleted successfully");

      setIsDelete(false);
      fetchServices();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-[90px] pt-4  pb-8 sm:pt-6 md:pt-[30px] min-h-full">
      {/* Info */}
      <div className="mb-[20px] text-[clamp(10px,1vw,14px)] rounded-lg border border-[#DBE1E0] bg-[#E0F4F3] px-3 sm:px-4 md:pl-[30px] py-3 md:py-[14px] flex gap-[15px] items-center">
        <LuClockAlert />
        <p>Services you add here appear as cards on your public profile.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 w-full">
        <ServiceSection
          data={servicesList}
          setEdit={setEdit}
          setIsDelete={setIsDelete}
          loading={loadingServices}
          setEditData={(service) => {
            setEditId(service.id);
            setIsCompanyDropdownOpen(false);
            setCompanySearchTerm("");
            setForm({
              serviceType: service.service_type,
              company: service.company,
              companyLogoUrl: service.company_logo_url || "",
              experience:
                service.experience_years === null ||
                service.experience_years === undefined
                  ? ""
                  : String(service.experience_years),
              fromYear: normalizeDateInputValue(service.from_year),
              toYear: normalizeDateInputValue(service.to_year),
              isCurrentlyWorking: !service.to_year, // NEW: Checks the box if DB to_year is null
              numberOfClients:
                service.no_of_clients === null ||
                  service.no_of_clients === undefined
                  ? ""
                  : String(service.no_of_clients),
              numberOfClimes:
                service.number_of_climes === null ||
                service.number_of_climes === undefined
                  ? ""
                  : String(service.number_of_climes),
              services: service.key_services || [""],
              shortSummary: service.short_summary || "",
            });
          }}
          setDeleteId={setDeleteId}
        />
      </div>

      {/* ADD SERVICE MODAL */}
      {isService && (
        <ModalWrapper onClose={closeAddServiceModal}>
          <div className="bg-white w-[92vw] sm:w-[85vw] md:w-[70vw] lg:w-[50vw] max-w-lg overflow-y-scroll max-h-[543px] flex flex-col rounded-[2rem] shadow-xl border border-gray-100 h-auto no-scrollbar z-9999">
            <div className="px-8 py-5 flex justify-between items-center border-b border-gray-100">
              <div className="flex items-center gap-3">
                <FaPlus className="text-[#6333C0] text-lg" />
                <h2 className="text-xl font-bold text-slate-900">
                  Add New Service
                </h2>
              </div>
              <button
                onClick={closeAddServiceModal}
                className="bg-slate-50 p-1.5 rounded-full text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <MdClose size={22} />
              </button>
            </div>

            <div className="p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col gap-3 sm:gap-4 md:gap-5">
              {/* Service Type */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={form.serviceType}
                    onChange={(e) => handleServiceTypeChange(e.target.value)}
                    className={`w-full appearance-none py-3.5 pl-5 pr-14 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all ${form.serviceType ? "text-slate-900" : "text-gray-400"
                      }`}
                  >
                    <option value="">Select service type</option>
                    {SERVICE_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option} className="text-slate-900">
                        {option}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-gray-400">
                    <MdKeyboardArrowDown size={22} />
                  </span>
                </div>
              </div>

              {/* Company */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Company <span className="text-red-500">*</span>
                </label>
                {isOtherServiceType ? (
                  <input
                    value={form.company}
                    onChange={(e) => handleChange("company", e.target.value)}
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="Enter company name"
                  />
                ) : (
                  <div className="relative" ref={companyDropdownRef}>
                    <input
                      value={isCompanyDropdownOpen ? companySearchTerm : form.company}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCompanySearchTerm(value);
                        handleChange("company", value);
                        setIsCompanyDropdownOpen(true);
                      }}
                      onFocus={() => {
                        if (!form.serviceType) return;
                        setCompanySearchTerm(form.company);
                        setIsCompanyDropdownOpen(true);
                      }}
                      disabled={!form.serviceType}
                      className={`w-full py-3.5 pl-5 pr-12 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all ${form.company ? "text-slate-900" : "text-gray-400"
                        } ${!form.serviceType ? "cursor-not-allowed opacity-60" : ""}`}
                      placeholder={
                        form.serviceType
                          ? "Search or select company"
                          : "Select service type first"
                      }
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!form.serviceType) return;
                        if (!isCompanyDropdownOpen) {
                          setCompanySearchTerm("");
                        }
                        setIsCompanyDropdownOpen((prev) => !prev);
                      }}
                      disabled={!form.serviceType}
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <MdKeyboardArrowDown
                        size={22}
                        className={`transition-transform ${isCompanyDropdownOpen ? "rotate-180" : ""
                          }`}
                      />
                    </button>

                    {isCompanyDropdownOpen && form.serviceType && (
                      <div className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
                        {filteredCompanyOptions.length ? (
                          filteredCompanyOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                handleChange("company", option);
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

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Company Logo
                </label>
                <input
                  ref={companyLogoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadCompanyLogo(e.target.files?.[0])}
                />
                <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-[#FAFCFB] px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-600">
                      {form.companyLogoUrl
                        ? "Company logo uploaded"
                        : "Upload company logo"}
                    </span>
                    <button
                      type="button"
                      disabled={isLogoUploading}
                      onClick={() => companyLogoInputRef.current?.click()}
                      className="rounded-lg bg-[#0A4A4A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#083a38] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      {isLogoUploading ? "Uploading..." : "Choose File"}
                    </button>
                  </div>

                  {form.companyLogoUrl && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2">
                      <span className="truncate text-xs text-slate-500">
                        Logo uploaded successfully
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChange("companyLogoUrl", "")}
                        className="text-xs font-semibold text-red-500 hover:text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Dates */}
              <h className="text-sm font-semibold -mb-3">Duration</h>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    From
                  </label>
                  <input
                    type="date"
                    value={form.fromYear}
                    onChange={(e) => handleChange("fromYear", e.target.value)}
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    To
                  </label>
                  {/* NEW: Disable logic and clearing value if currently working */}
                  <input
                    type="date"
                    value={form.isCurrentlyWorking ? "" : form.toYear}
                    disabled={form.isCurrentlyWorking}
                    onChange={(e) => handleChange("toYear", e.target.value)}
                    className={`w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] outline-none transition-all ${form.isCurrentlyWorking
                        ? "bg-slate-100 cursor-not-allowed text-gray-400"
                        : "focus:border-[#0D6060]"
                      }`}
                  />
                </div>
              </div>

              {/* NEW: Currently Working Checkbox */}
              <div className="flex items-center gap-2 mt-[-5px]">
                <input
                  type="checkbox"
                  id="addCurrentlyWorking"
                  checked={form.isCurrentlyWorking}
                  onChange={(e) =>
                    handleChange("isCurrentlyWorking", e.target.checked)
                  }
                  className="w-4 h-4 text-[#0D6060] bg-gray-100 border-gray-300 rounded focus:ring-[#0D6060] cursor-pointer"
                />
                <label
                  htmlFor="addCurrentlyWorking"
                  className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                >
                  Currently working here / Ongoing
                </label>
              </div>

              {/* Number of Clients / Climes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    Number of Clients
                  </label>
                  <input
                    value={form.numberOfClients}
                    onChange={(e) =>
                      handleChange(
                        "numberOfClients",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    inputMode="numeric"
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="e.g. 250"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    Number Of Claims
                  </label>
                  <input
                    value={form.numberOfClimes}
                    onChange={(e) =>
                      handleChange(
                        "numberOfClimes",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    inputMode="numeric"
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="e.g. 120"
                  />
                </div>
              </div>

              {/* Dynamic Services Section */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Key Services Offered <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col gap-3">
                  {form.services.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        value={item}
                        onChange={(e) =>
                          handleServiceChange(index, e.target.value)
                        }
                        className="flex-1 py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                        placeholder="e.g. Term Insurance Plans"
                      />
                      <button
                        type="button"
                        onClick={() => removeServicePoint(index)}
                        className="p-2 rounded-lg border border-red-100 bg-red-50 text-red-400 hover:text-red-600 transition-all shrink-0 cursor-pointer"
                      >
                        <MdClose size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addServicePoint}
                  className="flex items-center gap-2 text-[#0D6060] font-bold text-xs mt-1 w-fit hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <FaPlus size={14} />
                  Add Point
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Short Summary
                </label>
                <textarea
                  value={form.shortSummary}
                  onChange={(e) =>
                    handleChange("shortSummary", e.target.value)
                  }
                  rows={3}
                  className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all resize-none"
                  placeholder="Write a short summary about this service"
                />
              </div>

              <button
                disabled={isSubmitting}
                className={`w-full mt-2 bg-[#0a4d4a] hover:bg-[#073a38] text-white py-4 rounded-2xl font-bold text-sm transition-transform shadow-lg shadow-emerald-900/10 cursor-pointer ${isSubmitting ? "opacity-70 cursor-not-allowed" : "active:scale-[0.98]"
                  }`}
                onClick={handleSubmit}
              >
                {isSubmitting ? "Adding..." : "Submit"}
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* EDIT MODAL */}
      {isEdit && (
        <ModalWrapper onClose={closeEditServiceModal}>
          <div className="bg-white w-[92vw] sm:w-[85vw] md:w-[70vw] lg:w-[50vw] max-w-lg overflow-y-scroll max-h-[543px] flex flex-col rounded-[2rem] shadow-xl border border-gray-100 h-auto no-scrollbar z-9999">
            <div className="px-8 py-5 flex justify-between items-center border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-orange-500 text-lg">✏️</span>
                <h2 className="text-xl font-bold text-slate-900">
                  Edit Service
                </h2>
              </div>
              <button
                onClick={closeEditServiceModal}
                className="bg-slate-50 p-1.5 rounded-full text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <MdClose size={22} />
              </button>
            </div>

            <div className="p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col gap-3 sm:gap-4 md:gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Service Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={form.serviceType}
                    onChange={(e) => handleServiceTypeChange(e.target.value)}
                    className={`w-full appearance-none py-3.5 pl-5 pr-14 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all ${
                      form.serviceType ? "text-slate-900" : "text-gray-400"
                    }`}
                  >
                    <option value="">Select service type</option>
                    {SERVICE_TYPE_OPTIONS.map((option) => (
                      <option key={option} value={option} className="text-slate-900">
                        {option}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-gray-400">
                    <MdKeyboardArrowDown size={22} />
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Company <span className="text-red-500">*</span>
                </label>
                {isOtherServiceType ? (
                  <input
                    value={form.company}
                    onChange={(e) => handleChange("company", e.target.value)}
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="Enter company name"
                  />
                ) : (
                  <div className="relative" ref={companyDropdownRef}>
                    <input
                      value={isCompanyDropdownOpen ? companySearchTerm : form.company}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCompanySearchTerm(value);
                        handleChange("company", value);
                        setIsCompanyDropdownOpen(true);
                      }}
                      onFocus={() => {
                        if (!form.serviceType) return;
                        setCompanySearchTerm(form.company);
                        setIsCompanyDropdownOpen(true);
                      }}
                      disabled={!form.serviceType}
                      className={`w-full py-3.5 pl-5 pr-12 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all ${
                        form.company ? "text-slate-900" : "text-gray-400"
                      } ${!form.serviceType ? "cursor-not-allowed opacity-60" : ""}`}
                      placeholder={
                        form.serviceType
                          ? "Search or select company"
                          : "Select service type first"
                      }
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!form.serviceType) return;
                        if (!isCompanyDropdownOpen) {
                          setCompanySearchTerm("");
                        }
                        setIsCompanyDropdownOpen((prev) => !prev);
                      }}
                      disabled={!form.serviceType}
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <MdKeyboardArrowDown
                        size={22}
                        className={`transition-transform ${
                          isCompanyDropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isCompanyDropdownOpen && form.serviceType && (
                      <div className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
                        {filteredCompanyOptions.length ? (
                          filteredCompanyOptions.map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                handleChange("company", option);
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

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Company Logo
                </label>
                <input
                  ref={companyLogoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => uploadCompanyLogo(e.target.files?.[0])}
                />
                <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-[#FAFCFB] px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-600">
                      {form.companyLogoUrl
                        ? "Company logo uploaded"
                        : "Upload company logo"}
                    </span>
                    <button
                      type="button"
                      disabled={isLogoUploading}
                      onClick={() => companyLogoInputRef.current?.click()}
                      className="rounded-lg bg-[#0A4A4A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#083a38] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      {isLogoUploading ? "Uploading..." : "Choose File"}
                    </button>
                  </div>

                  {form.companyLogoUrl && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2">
                      <span className="truncate text-xs text-slate-500">
                        Logo uploaded successfully
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChange("companyLogoUrl", "")}
                        className="text-xs font-semibold text-red-500 hover:text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h className="text-sm font-semibold -mb-3">Duration</h>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    From
                  </label>
                  <input
                    type="date"
                    value={form.fromYear}
                    onChange={(e) => handleChange("fromYear", e.target.value)}
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    To
                  </label>
                  <input
                    type="date"
                    value={form.isCurrentlyWorking ? "" : form.toYear}
                    disabled={form.isCurrentlyWorking}
                    onChange={(e) => handleChange("toYear", e.target.value)}
                    className={`w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] outline-none transition-all ${
                      form.isCurrentlyWorking
                        ? "bg-slate-100 cursor-not-allowed text-gray-400"
                        : "focus:border-[#0D6060]"
                    }`}
                  />
                </div>
              </div>

              {/* NEW: Currently Working Checkbox */}
              <div className="flex items-center gap-2 mt-[-5px]">
                <input
                  type="checkbox"
                  id="editCurrentlyWorking"
                  checked={form.isCurrentlyWorking}
                  onChange={(e) =>
                    handleChange("isCurrentlyWorking", e.target.checked)
                  }
                  className="w-4 h-4 text-[#0D6060] bg-gray-100 border-gray-300 rounded focus:ring-[#0D6060] cursor-pointer"
                />
                <label
                  htmlFor="editCurrentlyWorking"
                  className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                >
                  Currently working here / Ongoing
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    Number of Clients
                  </label>
                  <input
                    value={form.numberOfClients}
                    onChange={(e) =>
                      handleChange(
                        "numberOfClients",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    inputMode="numeric"
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="e.g. 250"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-800 text-[0.95rem]">
                    Number Of Claims
                  </label>
                  <input
                    value={form.numberOfClimes}
                    onChange={(e) =>
                      handleChange(
                        "numberOfClimes",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    inputMode="numeric"
                    className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                    placeholder="e.g. 120"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Key Services Offered <span className="text-red-500">*</span>
                </label>

                <div className="flex flex-col gap-3">
                  {form.services.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        value={item}
                        onChange={(e) =>
                          handleServiceChange(index, e.target.value)
                        }
                        className="flex-1 py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all"
                        placeholder="e.g. Term Insurance Plans"
                      />
                      <button
                        type="button"
                        onClick={() => removeServicePoint(index)}
                        className="p-2 rounded-lg border border-red-100 bg-red-50 text-red-400 hover:text-red-600 transition-all shrink-0 cursor-pointer"
                      >
                        <MdClose size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addServicePoint}
                  className="flex items-center gap-2 text-[#0D6060] font-bold text-xs mt-1 w-fit hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <FaPlus size={14} />
                  Add Point
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-800 text-[0.95rem]">
                  Short Summary
                </label>
                <textarea
                  value={form.shortSummary}
                  onChange={(e) =>
                    handleChange("shortSummary", e.target.value)
                  }
                  rows={3}
                  className="w-full py-3.5 px-5 rounded-xl border border-gray-200 bg-[#FAFCFB] focus:border-[#0D6060] outline-none transition-all resize-none"
                  placeholder="Write a short summary about this service"
                />
              </div>

              <button
                disabled={isUpdating}
                className={`w-full mt-2 bg-[#0a4d4a] hover:bg-[#073a38] text-white py-4 rounded-2xl font-bold text-sm transition-transform shadow-lg shadow-emerald-900/10 cursor-pointer ${isUpdating ? "opacity-70 cursor-not-allowed" : "active:scale-[0.98]"
                  }`}
                onClick={handleEditSubmit}
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* DELETE MODAL REMAINS UNCHANGED */}
      {isDelete && (
        <ModalWrapper onClose={() => setIsDelete(false)}>
          <div className="bg-white w-[calc(100vw-2rem)] sm:w-full max-w-md overflow-hidden flex flex-col rounded-[2rem] shadow-xl border border-gray-100 h-auto">
            <div className="px-8 py-5 flex justify-between items-center border-b border-gray-100">
              <h2 className="text-xl font-bold text-slate-900">
                Delete Service?
              </h2>
              <button
                onClick={() => setIsDelete(false)}
                className="bg-slate-50 p-1.5 rounded-full text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <MdClose size={22} />
              </button>
            </div>

            <div className="p-8 flex flex-col gap-8">
              <p className="text-slate-600 text-center text-lg">
                Remove{" "}
                <span className="font-bold text-slate-900">Life Insurance</span>{" "}
                from your profile?
              </p>

              <div className="flex items-center gap-4">
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex-1 py-4 rounded-2xl border border-red-200 bg-red-50 text-red-500 font-bold text-base transition-all active:scale-[0.98] hover:bg-red-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>

                <button
                  onClick={() => setIsDelete(false)}
                  className="flex-1 py-4 rounded-2xl bg-[#0a4d4a] text-white font-bold text-base transition-all active:scale-[0.98] hover:bg-[#073a38] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
}
