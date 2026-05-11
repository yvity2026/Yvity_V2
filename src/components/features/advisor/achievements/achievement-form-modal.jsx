import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { FiUpload } from "react-icons/fi";

const ICONS = [
  { emoji: "🏅", bg: "bg-[#FEF3C7]", text: "MDRT qualifier" },
  { emoji: "💎", bg: "bg-[#EFF6FF]", text: "TOT qualifier" },
  { emoji: "👑", bg: "bg-[#F3F4F6]", text: "COT qualifier" },
  { emoji: "🌟", bg: "bg-[#FEF3C7]", text: "Reward" },
  { emoji: "🏆", bg: "bg-[#FEF3C7]", text: "Award" },
  { emoji: "📜", bg: "bg-[#F3F4F6]", text: "Certified" },
  // { emoji: "🎓", bg: "bg-[#F4ECE1]", text: "Graduate" },
];

export default function AchievementFormModal({
  isOpen,
  onClose,
  initialData,
  onSubmit,
}) {
  const isEditing = !!initialData;
  const normalizeYearInput = (value) =>
    String(value || "")
      .replace(/\D/g, "")
      .slice(0, 4);
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    image_url: "",
    organisation: "",
    year: "",
    description: "",
    icon: "🏆",
  });

  // State to hold year validation error
  const [yearError, setYearError] = useState("");
  const [activeTitle, setActiveTitle] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const imageUrl = URL.createObjectURL(file);

    setUploadedImage({
      file,
      preview: imageUrl,
      name: file.name,
    });
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image_url: "" }));
    setUploadedImage(null);
  };
  // NEW: State to control loading and prevent multiple submissions
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialData && isOpen) {
      setFormData({
        title: initialData.title || "",
        type: initialData.type || "",
        image_url: initialData.image_url || "",
        organisation: initialData.organisation || "",
        year: normalizeYearInput(initialData.year),
        description: initialData.description || "",
        icon: initialData.icon || "🏆",
      });
      setUploadedImage(
        initialData.image_url
          ? {
              file: null,
              preview: initialData.image_url,
              name: initialData.title || "Achievement image",
            }
          : null,
      );
      setYearError(""); // Reset error when modal opens
    } else if (!isOpen) {
      setFormData({
        title: "",
        type: "",
        image_url: "",
        organisation: "",
        year: "",
        description: "",
        icon: "🏆",
      });
      setUploadedImage(null);
      setYearError(""); // Reset error when modal closes
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === "year" ? normalizeYearInput(value) : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));

    // Clear the error as soon as the user starts typing again
    if (name === "year") {
      setYearError("");
    }
  };

  const handleIconSelect = (emoji) => {
    setFormData((prev) => ({ ...prev, icon: emoji }));
  };

  // Helper function to validate and format the year string
  const validateAndFormatYear = (inputStr) => {
    const normalizedInput = inputStr.replace(/\s+/g, " ").trim();

    if (!/^\d{4}$/.test(normalizedInput)) {
      return {
        isValid: false,
        error: "Must be a valid 4-digit year (e.g. 2024).",
      };
    }

    return { isValid: true, formattedValue: normalizedInput };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationResult = validateAndFormatYear(formData.year.trim());

    if (!validationResult.isValid) {
      setYearError(validationResult.error);
      return;
    }

    if (isLoading) return;

    try {
      setIsLoading(true);

      let uploadedImageUrl = formData.image_url || "";

      /*
     |--------------------------------------------------------------------------
     | STEP 1: Upload image to S3
     |--------------------------------------------------------------------------
     */
      if (uploadedImage?.file) {
        const uploadFormData = new FormData();

        uploadFormData.append("file", uploadedImage.file);

        const uploadRes = await fetch("/api/advisor/achievements/upload", {
          method: "POST",
          body: uploadFormData,
        });

        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "Image upload failed");
        }

        uploadedImageUrl = uploadData.url;
      }

      /*
     |--------------------------------------------------------------------------
     | STEP 2: Create achievement
     |--------------------------------------------------------------------------
     */
      const payload = {
        title: formData.title.trim(),
        type: formData.type.trim(),
        organisation: formData.organisation.trim(),
        description: formData.description.trim(),
        icon: formData.icon,
        achievement_year: validationResult.formattedValue,
        image_url: uploadedImageUrl,
      };

      const res = await fetch(
        isEditing
          ? `/api/advisor/achievements/${initialData.id}`
          : "/api/advisor/achievements",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      await onSubmit?.();

      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-300 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[24px] w-full max-w-[500px] shadow-2xl overflow-hidden flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <h2 className="text-[18px] font-bold text-[#111827]">
              {isEditing ? "Edit Achievement" : "Add Achievement"}
            </h2>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-[#F3F4F6] text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[80vh] no-scrollbar">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-[14px] font-bold text-[#111827]">
                Icon / Badge <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {ICONS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        icon: item.emoji,
                        title: item.text,
                      }));
                    }}
                    className={`group flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 cursor-pointer justify-center ${
                      formData.icon === item.emoji
                        ? "border-[#0A4A4A] bg-[#0A4A4A] shadow-md"
                        : "border-gray-200 bg-white hover:border-[#0A4A4A]/40 hover:bg-gray-50"
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className={`flex h-6 w-8 shrink-0 items-center justify-center rounded-lg text-xl transition-all ${
                        formData.icon === item.emoji
                          ? "bg-white/15 text-white"
                          : "bg-gray-100 group-hover:bg-[#0A4A4A]/5"
                      }`}
                    >
                      {item.emoji}
                    </div>

                    {/* Text */}
                    <div className="flex flex-col">
                      <span
                        className={`text-[10px] font-semibold transition-colors ${
                          formData.icon === item.emoji
                            ? "text-white"
                            : "text-[#111827]"
                        }`}
                      >
                        {item.text}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-1.5">
                Achievement Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. MDRT Qualifier"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition-all bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-1.5">
                Achievement Type <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="type"
                value={formData.type}
                onChange={handleChange}
                placeholder="e.g. MDRT Qualifier"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition-all bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-1.5">
                Organisation / Issuer <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="organisation"
                value={formData.organisation}
                onChange={handleChange}
                placeholder="e.g. LIC, YVITY"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition-all bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-1.5">
                Achievement Year <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="e.g. 2024"
                inputMode="numeric"
                maxLength={4}
                className={`w-full border rounded-xl px-4 py-3 text-[14px] outline-none transition-all bg-white ${
                  yearError
                    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A]"
                }`}
                required
              />
              {/* Error message display */}
              {yearError && (
                <p className="text-red-500 text-xs mt-1.5 font-medium">
                  {yearError}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-1.5">
                Description (optional)
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of your role or achievement..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[14px] outline-none focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A] transition-all bg-white resize-none"
              />
            </div>

            <div>
              <label className="block text-[14px] font-bold text-[#111827] mb-2">
                Achievement Image
              </label>

              {!uploadedImage ? (
                <label className="group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-[#FAFAFA] px-6 py-8 text-center transition-all duration-300 hover:border-[#0A4A4A]/50 hover:bg-[#F9FAFB]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  {/* Upload Icon */}
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#0A4A4A]/10 text-2xl transition-all duration-300 group-hover:scale-105">
                    <FiUpload />
                  </div>

                  <p className="text-sm font-semibold text-[#111827]">
                    Upload Achievement Image
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    PNG, JPG or WEBP (single image only)
                  </p>

                  <div className="mt-4 rounded-lg bg-[#0A4A4A] px-4 py-2 text-xs font-medium text-white transition-all duration-300 group-hover:bg-[#083a3a]">
                    Choose File
                  </div>
                </label>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                  {/* Preview */}
                  <div className="relative">
                    <img
                      src={uploadedImage.preview}
                      alt="Preview"
                      className="h-[220px] w-full object-cover"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent" />

                    {/* Badge */}
                    <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#111827] backdrop-blur-sm">
                      {uploadedImage?.file ? "Uploaded" : "Existing image"}
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#111827]">
                        {uploadedImage.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        Single image uploaded
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Reupload */}
                      <label className="cursor-pointer rounded-lg border border-[#0A4A4A]/20 bg-[#0A4A4A]/5 px-3 py-2 text-xs font-medium text-[#0A4A4A] transition-all hover:bg-[#0A4A4A]/10">
                        Reupload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={removeImage}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition-all hover:bg-red-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              {/* NEW: Disable button, update classes, and change text based on isLoading */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full bg-[#0A4A4A] hover:bg-[#083a3a] text-white font-bold py-3.5 rounded-xl text-sm transition-colors ${
                  isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                {isLoading
                  ? isEditing
                    ? "Saving..."
                    : "Adding..."
                  : isEditing
                    ? "Save Changes"
                    : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
