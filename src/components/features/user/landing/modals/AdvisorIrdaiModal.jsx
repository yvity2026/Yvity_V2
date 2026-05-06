import React, { useRef, useState } from "react";
import { IoClose, IoCloudUploadOutline } from "react-icons/io5";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi";
import Image from "next/image";
import toast from "react-hot-toast";

const VALID_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const AdvisorIrdaiModal = ({
  isOpen,
  onClose,
  onBack,
  onSubmit,
  isSubmitting = false,
  rejectedReason = "",
}) => {
  const [licenseNumber, setLicenseNumber] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const isLicenseValid = /^\d{7}$/.test(licenseNumber.trim());

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!VALID_TYPES.includes(selectedFile.type)) {
      toast.error("Only JPG, PNG, or PDF files are allowed");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("File size must be under 5MB");
      return;
    }

    setFile(selectedFile);
    toast.success("Certificate uploaded successfully");
  };

  const handleSubmit = () => {
    if (isSubmitting) return;

    if (!isLicenseValid) {
      toast.error("IRDAI License No must be exactly 7 digits");
      return;
    }

    if (!file) {
      toast.error("Upload certificate image");
      return;
    }

    onSubmit?.({
      licenseNumber: licenseNumber.trim(),
      certificateFile: file,
    });
  };

  const resetAndClose = () => {
    setLicenseNumber("");
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative flex max-h-[95vh] w-full max-w-[600px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_0_8px_2px_rgba(245,158,11,0.25)]">
        <div className="bg-[#0D4D4D] p-6 text-white shrink-0">
          <button
            onClick={resetAndClose}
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

          <h2 className="font-cormorant text-[32px] font-bold">
            IRDAI Verification
          </h2>
          <p className="font-poppins text-[16px] text-[#A9A9A9]">
            Silver and Gold advisors need IRDAI details for review.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#F9F8F6] px-8 py-6">
          <div className="space-y-4">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0D4D4D]"
            >
              <HiOutlineArrowLeft /> Back
            </button>

            {rejectedReason ? (
              <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#FFF7ED] px-4 py-4">
                <p className="text-sm font-semibold text-[#B45309]">
                  Previous submission was rejected
                </p>
                <p className="mt-1 text-sm leading-5 text-gray-700">
                  {rejectedReason}
                </p>
              </div>
            ) : null}

            <div className="rounded-2xl bg-[#E8F4F4] px-4 py-6">
              <div className="space-y-1">
                <label className="text-sm font-bold text-gray-700">
                  IRDAI License No.
                </label>

                <div className="relative">
                  <input
                    value={licenseNumber}
                    onChange={(e) =>
                      setLicenseNumber(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    type="text"
                    placeholder="e.g. 1234567"
                    inputMode="numeric"
                    maxLength="7"
                    className={`w-full rounded-xl border bg-white p-3 pr-10 outline-none transition-all ${
                      isLicenseValid
                        ? "border-green-500"
                        : licenseNumber
                          ? "border-red-400"
                          : "border-gray-200"
                    } focus:ring-2 focus:ring-green-400/20`}
                  />
                </div>
              </div>
            </div>

            <p className="font-poppins text-[clamp(12px,1.5vw,16px)] text-[#374151]">
              Upload IRDAI Certificate
            </p>

            <div className="flex flex-col gap-4 rounded-lg border border-[#E6E6E6] bg-[#F8F6F1] px-4 py-6">
              <p className="font-poppins text-[clamp(8px,1vw,12px)] leading-[20px] text-[#6B7280]">
                Upload a single screenshot or image of your IRDAI license. It
                should show all your registered companies and details.
              </p>

              <p className="rounded-lg border-l-[3px] border-l-[#0D6060] bg-[#E8F4F4] py-[10px] pl-[20px] pr-[14px] font-poppins text-[clamp(8px,1vw,12px)] leading-[20px] text-[#6B7280]">
                Take a screenshot from the IRDAI website showing your license
                details. One image is sufficient - it will show all companies
                registered under your license.
              </p>

              <div
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  file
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
                  onChange={handleFileChange}
                />

                {!file ? (
                  <>
                    <IoCloudUploadOutline
                      size={36}
                      className="mb-2 text-gray-400"
                    />
                    <p className="font-semibold text-gray-700">
                      Tap to upload certificate
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      IRDAI license screenshot • JPG, PNG • Max 5MB
                    </p>
                  </>
                ) : (
                  <div className="font-semibold text-green-600">
                    Certificate uploaded successfully
                  </div>
                )}
              </div>

              {file ? (
                <div className="flex items-center justify-between rounded-xl border bg-white p-4">
                  <div>
                    <p className="truncate text-sm font-semibold text-gray-700">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="cursor-pointer text-sm font-semibold text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t bg-white p-6">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-4 font-bold transition-all ${
              isSubmitting
                ? "cursor-not-allowed bg-gray-300 text-gray-500"
                : "cursor-pointer bg-[#F39C12] text-white hover:bg-[#E67E22]"
            }`}
          >
            {isSubmitting ? "Submitting..." : "Submit IRDAI Details"}
            <HiOutlineArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvisorIrdaiModal;
