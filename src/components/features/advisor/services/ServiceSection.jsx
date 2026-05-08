"use client";
import Skeleton from "@/app/components/skeleton/Skeleton";
import React from "react";
import { FaBuildingColumns, FaShield } from "react-icons/fa6";
import { HiOutlineDocumentText, HiOutlineUsers } from "react-icons/hi2";
import { MdOutlineCalendarToday } from "react-icons/md";

const formatDateValue = (value) => {
  if (!value) return "";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value).split("T")[0].trim();
  }

  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(date);
};

const ServiceSection = ({
  data = [],
  setIsDelete,
  setEdit,
  setEditData,
  setDeleteId,
  ShowActions = true,
  loading = false,
}) => {
  return (
    <>
      {loading ? (
        <div className="w-full rounded-2xl border border-[#E2E1DC] bg-white pb-[38px] shadow-none">
          {/* Header Skeleton */}
          <div className="max-h-[60px] px-3 sm:px-4 md:px-[30px] py-3 md:py-[18px] rounded-t-2xl bg-[#2A9D8F] flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-5 rounded-full bg-white/40" />
              <Skeleton className="h-4 w-32 bg-white/40 rounded-md" />
            </div>

            {ShowActions && (
              <div className="flex gap-2">
                <Skeleton className="h-6 w-14 rounded-md bg-white/40" />
                <Skeleton className="h-6 w-16 rounded-md bg-white/40" />
              </div>
            )}
          </div>

          {/* Body Skeleton */}
          <div className="pl-3 sm:pl-4 md:pl-[40px] mt-[16px] flex flex-col gap-3">
            <Skeleton className="h-7 w-28 rounded-lg" />
            <Skeleton className="h-3 w-32 rounded-md" />

            <div className="flex flex-col gap-2 mt-1">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-3 w-40 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {data?.length > 0 ? (
            data.map((service) => (
              <div
                key={service.id}
                className="w-full rounded-2xl border border-[#E2E1DC] bg-white pb-4 sm:pb-6 md:pb-[38px] shadow-none lx:w-full"
              >
                {/* Header */}
                <div className="min-h-[56px] px-3 sm:px-4 lg:px-[30px] py-3 md:py-[18px] rounded-t-2xl bg-[#2A9D8F] shadow-[0_0_2px_0_rgba(0,0,0,0.25)] flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <span className="flex items-center gap-2 text-[#F8F6F1] font-[Poppins] text-[clamp(12px,1.5vw,16px)] font-bold leading-normal">
                    <FaShield />
                    {service.service_type}
                  </span>

                  {ShowActions && (
                    <span className="flex gap-2 w-full sm:w-auto justify-end">
                      <button
                        className="p-[10px] rounded-[6px] h-[26px] flex items-center border border-[#D5D5D5] bg-white text-[#0A4A4A] font-poppins text-xs font-medium leading-normal cursor-pointer"
                        onClick={() => {
                          setEditData(service); // ✅ full object for edit
                          setEdit(true);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="p-[10px] rounded-[6px] h-[26px] flex items-center border border-[#F7C6C6] bg-white text-[#D32323] font-poppins text-xs font-medium leading-normal cursor-pointer"
                        onClick={() => {
                          setDeleteId(service.id);
                          setIsDelete(true);
                        }}
                      >
                        Delete
                      </button>
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="px-3 sm:px-4 lg:px-[30px] pt-4 sm:pt-5">
                  <div className="rounded-[6px] border border-[#ECE7DC] bg-[#FFFEFC] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-[55px] w-[100px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E8E3D8] bg-white">
                        {service.company_logo_url ? (
                          <img
                            src={service.company_logo_url}
                            alt={`${service.company} logo`}
                            className="h-full w-full object-contain p-2"
                          />
                        ) : (
                          <FaBuildingColumns className="text-[22px] text-[#0A4A4A]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-poppins text-[18px] font-bold leading-tight text-[#1F2937]">
                          {service.company}
                        </p>
                        <p className="mt-1 font-nunito text-sm font-semibold text-[#A88B43]">
                          {service.service_type}
                        </p>
                      </div>
                    </div>

                    {(service.from_year || service.to_year) && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE7DC] pt-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#6B7280]">
                          <MdOutlineCalendarToday className="text-base text-[#9CA3AF]" />
                          <span>
                            {formatDateValue(service.from_year) || "N/A"} -{" "}
                            <span className="font-bold text-[#374151]">
                              {formatDateValue(service.to_year) || "Present"}
                            </span>
                          </span>
                        </div>

                        {!service.to_year && (
                          <span className="rounded-full bg-[#F8EFD8] px-3 py-1 text-xs font-bold text-[#8C6A1A]">
                            Active
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex flex-col items-center justify-center rounded-[20px] border border-[#ECE7DC] bg-white px-4 py-3">
  <div className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.04em] text-[#7B8794]">
    <HiOutlineUsers className="text-sm" />
    Clients
  </div>
  <p className="mt-2 text-center font-poppins text-base font-bold leading-none text-[#0A4A4A]">
    {service.no_of_clients ?? 0}+
  </p>
</div> 

                      <div className="flex flex-col items-center justify-center rounded-[20px] border border-[#ECE7DC] bg-white px-4 py-3">
  <div className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.04em] text-[#7B8794]">
    <HiOutlineDocumentText className="text-sm" />
    Claims
  </div>
  <p className="mt-2 text-center font-poppins text-base font-bold leading-none text-[#0A4A4A]">
    {service.number_of_climes ?? 0}+
  </p>
</div>
                    </div>

                    {service.short_summary ? (
                      <p className="mt-4 text-sm leading-6 text-[#6B7280]">
                        {service.short_summary}
                      </p>
                    ) : null}

                    {service.key_services?.length ? (
                      <ul className="mt-4 flex flex-col gap-2 pl-4 text-sm leading-5 text-[#374151] list-disc">
                        {service.key_services.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm p-4">No services found</p>
          )}
        </>
      )}
    </>
  );
};

export default ServiceSection;
