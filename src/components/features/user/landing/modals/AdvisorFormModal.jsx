import React, { useEffect, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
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
  const [formData, setFormData] = useState(() => ({
    services: createInitialServices(form?.services || []),
    bio: form?.bio || "",
  }));
  const [serviceData, setServiceData] = useState(createEmptyServiceDraft);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState("");

  const companyDropdownRef = useRef(null);
  const soundsRef = useRef({});

  const companyOptions = COMPANY_OPTIONS[serviceData.service] || [];
  const isOtherServiceType = serviceData.service === "Other";
  const filteredCompanyOptions = companyOptions.filter((option) =>
    option.toLowerCase().includes(companySearchTerm.trim().toLowerCase()),
  );

  const availableServices = SERVICE_TYPE_OPTIONS.filter(
    (service) =>
      !formData.services.some(
        (addedService) =>
          addedService.service === service && addedService.service !== "Other",
      ),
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
    sound.play().catch(() => {});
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
      keyServices: prev.keyServices.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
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
    });
    resetServiceDraft();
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

    if (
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
      toYear: serviceData.toYear || "",
      numberOfClients: serviceData.numberOfClients
        ? Number(serviceData.numberOfClients)
        : null,
      keyServices: serviceData.keyServices.map((item) => item.trim()),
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

    if (!String(formData.bio || "").trim()) {
      toast.error("Short bio is required");
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (isSubmitting) return;
    if (!validateForm()) return;

    playSuccess();

    const cleanServices = formData.services.map(({ id, ...rest }) => ({
      ...rest,
    }));

    onContinue({
      ...formData,
      services: cleanServices,
      bio: formData.bio.trim(),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative flex max-h-[95vh] w-full max-w-[600px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_0_8px_2px_rgba(245,158,11,0.25)] no-scrollbar">
        <div className="cursor-pointer bg-[#0D4D4D] p-6 text-white shrink-0">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="absolute top-6 right-6 cursor-pointer rounded-full bg-white/10 p-2 hover:bg-white/20"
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

          <h2 className="rounded-lg font-cormorant text-[32px] font-bold">
            Insurance Advisor Profile
          </h2>
          <p className="rounded-lg font-poppins text-[16px] text-[A9A9A9]">
            Fill your advisor details-this is your public profile
          </p>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto bg-[#F9F8F6] pl-[45px] pt-[21px] pr-[55px]">
          {currentStep === 1 ? (
            <div className="space-y-4">
              <button
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-500"
                onClick={() => onBack()}
              >
                <HiOutlineArrowLeft /> Change role
              </button>

              <div className="rounded-lg border-l-4 border-[#0D4D4D] bg-[#EBF3F3] py-4 pl-[20px] pr-[104px] text-xs text-[#0D4D4D]">
                Insurance Advisor profile. This will be your public credibility
                profile on YVITY.
              </div>

              {formData.services.map((item) => (
                <div
                  key={item.id}
                  className="relative rounded-xl border border-gray-200 bg-white p-2 shadow-sm"
                >
                  <span className="mb-2 inline-block rounded bg-gray-100 px-2 py-1 text-[10px] font-bold uppercase text-[#0D4D4D]">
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
                    className="absolute top-4 right-4 cursor-pointer text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="space-y-4 rounded-2xl bg-[#E8F4F4] px-[16px] py-[24px]">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-gray-700">
                    Service Type <span className="text-red-500">*</span>
                  </label>
                  <button
                    onClick={handleAddService}
                    className="flex cursor-pointer items-center gap-1 rounded-md border border-[#C4C4C4] px-3 py-1 text-xs font-bold text-[#0D4D4D] transition-all hover:bg-[#0D4D4D] hover:text-white"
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
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                          isSelected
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
                      className="w-full rounded-xl border border-gray-200 bg-[#F8F6F1] p-3 outline-none focus:ring-2 ring-[#0D4D4D]/20"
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
                        className={`w-full rounded-xl border border-gray-200 bg-[#F8F6F1] p-3 pr-10 outline-none focus:ring-2 ring-[#0D4D4D]/20 ${
                          !serviceData.service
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
                          className={`transition-transform ${
                            isCompanyDropdownOpen ? "rotate-180" : ""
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
                                className="w-full cursor-pointer px-5 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50"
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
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
                      className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 ring-[#0D4D4D]/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-bold text-gray-700">
                      To Year
                    </label>
                    <input
                      type="date"
                      value={serviceData.toYear}
                      onChange={(e) =>
                        setServiceData((prev) => ({
                          ...prev,
                          toYear: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 ring-[#0D4D4D]/20"
                    />
                  </div>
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
                    className="w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 ring-[#0D4D4D]/20"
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
                          className="flex-1 rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 ring-[#0D4D4D]/20"
                          placeholder="e.g. Term Insurance Plans"
                        />
                        <button
                          type="button"
                          onClick={() => removeKeyServicePoint(index)}
                          className="shrink-0 cursor-pointer rounded-lg border border-red-100 bg-red-50 p-2 text-red-400 transition-all hover:text-red-600"
                        >
                          <IoClose size={18} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addKeyServicePoint}
                    className="mt-1 flex w-fit cursor-pointer items-center gap-2 text-base font-bold text-[#0D6060] transition-opacity hover:opacity-80"
                  >
                    <LuPlus size={14} />
                    Add Point
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0D4D4D]"
              >
                <HiOutlineArrowLeft /> Back
              </button>

              <div className="rounded-2xl bg-[#E8F4F4] px-[16px] py-[24px]">
                <p className="text-sm font-bold text-[#0D4D4D]">
                  Public profile summary
                </p>
                <p className="mt-2 text-sm text-[#4B5563]">
                  Free advisors can continue right away. If you choose the
                  Silver or Gold plan next, we will ask for your IRDAI
                  certificate after payment.
                </p>
              </div>

              <div className="space-y-1">
                <label className="mb-2 bg-[#F7F4ED] font-poppins text-[clamp(12px,1.5vw,16px)] font-medium leading-normal text-[#374151]">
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
                  className="min-h-[100px] w-full rounded-xl border border-[#E6E6E6] bg-[#FDFCFB] p-3 font-poppins text-[clamp(10px,1vw,14px)] font-normal leading-[24px] text-[#6B7280] outline-none focus:ring-2 ring-[#0D4D4D]/20"
                />
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t bg-white p-6">
          <button
            type="button"
            disabled={currentStep === 2 && isSubmitting}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-4 font-bold transition-all ${
              currentStep === 1 || !isSubmitting
                ? "cursor-pointer bg-[#F39C12] text-white hover:bg-[#E67E22]"
                : "cursor-not-allowed bg-gray-300 text-gray-500"
            }`}
            onClick={currentStep === 1 ? handleContinueStep : handleSubmit}
          >
            {currentStep === 1
              ? "Continue"
              : isSubmitting
                ? "Submitting..."
                : "Continue to Plan"}{" "}
            <HiOutlineArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvisorFormModal;
