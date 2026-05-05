"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa";
import { FaMessage, FaShield } from "react-icons/fa6";
import { IoIosStar } from "react-icons/io";
import { MdClose } from "react-icons/md";

import { ModalWrapper } from "@/app/components/layout/ModalWrapper";
import Testimonial_Stats from "@/components/features/advisor/Testimonials/Testimonial_Stats";
import Testimonials_filters from "@/components/features/advisor/Testimonials/Testimonials_filters";
import { useModal } from "@/context/ModalContext";

const normalizeTestimonialType = (value) => {
  if (!value) return "text";

  const normalized = String(value).trim().toLowerCase();

  if (normalized === "text" || normalized === "audio" || normalized === "video") {
    return normalized;
  }

  return "text";
};

const getAverageRating = (items) => {
  const ratings = items
    .map((item) => Number(item?.testimonial_rating ?? 0))
    .filter((rating) => Number.isFinite(rating) && rating > 0);

  if (!ratings.length) return 0;

  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return Number((total / ratings.length).toFixed(1));
};

const buildStats = (items) => [
  {
    count: items.length,
    label: "total",
    icon: "",
    style: "text-[#111827]",
  },
  {
    count: items.filter((item) => item.status === "pending").length,
    label: "Pending",
    icon: "",
    style: "text-[#F59E0B]",
  },
  {
    count: items.filter((item) => item.status === "approved").length,
    label: "Approval",
    icon: "",
    style: "text-[#0A4A4A]",
  },
  {
    count: getAverageRating(items),
    label: "Avg Rating",
    icon: <IoIosStar />,
    style: "text-[#111827]",
    iconStyle: "text-[#FDD835]",
  },
];

const Page = () => {
  const { trigger, clearTrigger } = useModal();

  const [isRequest, setIsRequest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [isResolvingClient, setIsResolvingClient] = useState(false);
  const [allTestimonials, setAllTestimonials] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [requestForm, setRequestForm] = useState({
    name: "",
    mobile: "",
    type: "",
    message: "",
  });
  const [clientLookupError, setClientLookupError] = useState("");

  const stats = useMemo(() => buildStats(allTestimonials), [allTestimonials]);

  const resetRequestForm = () => {
    setClientLookupError("");
    setIsResolvingClient(false);
    setRequestForm({
      name: "",
      mobile: "",
      type: "",
      message: "",
    });
  };

  useEffect(() => {
    if (trigger === "REQUEST_TESTIMONIAL") {
      setIsRequest(true);
      clearTrigger();
    }
  }, [clearTrigger, trigger]);

  useEffect(() => {
    const fetchAllTestimonials = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/advisor/testimonials", {
          cache: "no-store",
        });
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error || "Failed to fetch testimonials");
        }

        const items = Array.isArray(json.data)
          ? json.data.map((item) => ({
              ...item,
              testimonial_type: normalizeTestimonialType(item?.testimonial_type || item?.type),
            }))
          : [];

        setAllTestimonials(items);
        setTestimonials(items);
      } catch (err) {
        toast.error(err.message || "Failed to fetch testimonials");
      } finally {
        setLoading(false);
      }
    };

    fetchAllTestimonials();
  }, []);

  useEffect(() => {
    if (activeFilter === "All") {
      setTestimonials(allTestimonials);
      return;
    }

    const fetchFilteredTestimonials = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          type: activeFilter,
        });

        const res = await fetch(`/api/advisor/testimonials?${params.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.error || "Failed to fetch testimonials");
        }

        const items = Array.isArray(json.data)
          ? json.data.map((item) => ({
              ...item,
              testimonial_type: normalizeTestimonialType(item?.testimonial_type || item?.type),
            }))
          : [];

        setTestimonials(items);
      } catch (err) {
        toast.error(err.message || "Failed to fetch testimonials");
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredTestimonials();
  }, [activeFilter, allTestimonials]);

  const handleRequestChange = (field, value) => {
    setRequestForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  useEffect(() => {
    if (!isRequest) return;

    const mobile = requestForm.mobile.trim();

    if (mobile.length < 10) {
      setClientLookupError("");
      setIsResolvingClient(false);
      setRequestForm((prev) =>
        prev.name ? { ...prev, name: "" } : prev
      );
      return undefined;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setClientLookupError("Enter valid 10-digit mobile number");
      setRequestForm((prev) =>
        prev.name ? { ...prev, name: "" } : prev
      );
      return undefined;
    }

    let isCancelled = false;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setIsResolvingClient(true);
        setClientLookupError("");

        const res = await fetch(
          `/api/advisor/testimonials/request?mobile=${mobile}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );
        const json = await res.json();

        if (isCancelled) return;

        if (!res.ok) {
          setRequestForm((prev) => ({ ...prev, name: "" }));
          setClientLookupError(json.error || "No user found with this mobile number");
          return;
        }

        setRequestForm((prev) => ({
          ...prev,
          name: json?.data?.name || "",
        }));
      } catch (err) {
        if (err.name === "AbortError" || isCancelled) return;

        setRequestForm((prev) => ({ ...prev, name: "" }));
        setClientLookupError("Unable to fetch client details");
      } finally {
        if (!isCancelled) {
          setIsResolvingClient(false);
        }
      }
    }, 350);

    return () => {
      isCancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [isRequest, requestForm.mobile]);

  const validateRequestForm = () => {
    const { name, mobile } = requestForm;

    if (!name.trim()) {
      toast.error("Select a mobile number that exists in users");
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error("Enter valid 10-digit mobile number");
      return false;
    }

    if (clientLookupError) {
      toast.error(clientLookupError);
      return false;
    }

    return true;
  };

  const handleRequestSubmit = async () => {
    if (!validateRequestForm()) return;

    try {
      setIsSubmittingRequest(true);

      const res = await fetch("/api/advisor/testimonials/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: requestForm.name.trim(),
          mobile: requestForm.mobile.trim(),
          message: requestForm.message.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to send request");
      }

      toast.success(json.message || "Request sent successfully");
      setIsRequest(false);
      resetRequestForm();
    } catch (err) {
      toast.error(err.message || "Failed to send request");
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleTestimonialUpdate = (updatedTestimonial) => {
    const nextItem = {
      ...updatedTestimonial,
      testimonial_type: normalizeTestimonialType(
        updatedTestimonial?.testimonial_type || updatedTestimonial?.type
      ),
    };

    setAllTestimonials((prev) =>
      prev.map((item) => (item.id === nextItem.id ? { ...item, ...nextItem } : item))
    );
    setTestimonials((prev) =>
      prev.map((item) =>
        item.id === nextItem.id ? { ...item, ...nextItem } : item
      )
    );
  };

  return (
    <div>
      <div className="px-4 md:p-6 lg:p-10 xl:px-16 xl:pt-6 mx-auto w-full flex flex-col gap-6">
        <Testimonial_Stats stats={stats} loading={loading} />
        <Testimonials_filters
          loading={loading}
          allTestimonials={allTestimonials}
          testimonials={testimonials}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onTestimonialUpdate={handleTestimonialUpdate}
        />
      </div>

      {isRequest && (
        <ModalWrapper
          onClose={() => {
            setIsRequest(false);
            resetRequestForm();
          }}
        >
          <div className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl no-scrollbar">
            <div className="h-[62px] flex justify-between items-center border-b px-5 md:px-6">
              <span className="flex items-center gap-2 font-semibold">
                <FaMessage />
                Request Testimonials
              </span>

              <MdClose
                className="cursor-pointer"
                onClick={() => {
                  setIsRequest(false);
                  resetRequestForm();
                }}
              />
            </div>

            <div className="px-5 md:px-6 pb-6 mt-5 flex flex-col gap-4">
              <p className="rounded-lg border border-[#DBE1E0] bg-[#E0F4F3] px-4 py-4 text-[#0A4A4A] text-xs leading-5">
                Send a personalized request to your clients asking for a
                testimonial. They verify via OTP.
              </p>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">
                  Client Name <span className="text-red-600">*</span>
                </label>
                <input
                  className="py-3 px-4 rounded-lg border bg-[#FAFCFB]"
                  placeholder={
                    isResolvingClient
                      ? "Fetching client name..."
                      : "Client name will auto-fill from mobile"
                  }
                  value={requestForm.name}
                  readOnly
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">
                  Client Mobile <span className="text-red-600">*</span>
                </label>
                <input
                  className="py-3 px-4 rounded-lg border bg-[#FAFCFB]"
                  placeholder="10-digit mobile number"
                  value={requestForm.mobile}
                  onChange={(e) =>
                    handleRequestChange(
                      "mobile",
                      e.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                />
                {clientLookupError ? (
                  <p className="text-xs text-red-600">{clientLookupError}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">
                  Personal Message (Optional)
                </label>

                <textarea
                  className="py-3 px-4 rounded-lg border bg-[#FAFCFB]"
                  placeholder="e.g. Hi Ravi, I hope your plan is helping..."
                  value={requestForm.message}
                  onChange={(e) =>
                    handleRequestChange("message", e.target.value)
                  }
                />
              </div>

              <button
                onClick={handleRequestSubmit}
                disabled={
                  isSubmittingRequest ||
                  isResolvingClient ||
                  !requestForm.name.trim() ||
                  Boolean(clientLookupError)
                }
                className="mt-4 px-5 py-3 rounded-lg bg-[#0A4A4A] text-white"
              >
                {isSubmittingRequest ? "Sending..." : "Request Testimonial"}
              </button>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
};

export default Page;
