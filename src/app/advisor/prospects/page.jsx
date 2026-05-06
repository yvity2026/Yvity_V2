"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Pencil, Plus, RefreshCw, Trash2, Users, X } from "lucide-react";
import { useModal } from "@/context/ModalContext";

const API = "/api/advisor/prospects";

const getEmptyForm = () => ({
  name: "",
  phoneNumber: "",
  email: "",
  note: "",
});

function validateForm(formData) {
  const name = String(formData?.name || "").trim();
  const phoneNumber = String(formData?.phoneNumber || "").trim();
  const email = String(formData?.email || "").trim();

  if (!name) {
    return "Name is required";
  }

  if (!/^[A-Za-z\s]+$/.test(name)) {
    return "Name should contain only letters and spaces";
  }

  if (!phoneNumber) {
    return "Phone number is required";
  }

  if (!/^\d{10}$/.test(phoneNumber)) {
    return "Phone number must be exactly 10 digits";
  }

  if (!email) {
    return "Email is required";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return "Enter a valid email address";
  }

  return null;
}

function ModalShell({ children, onClose, maxWidth = "max-w-2xl" }) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        className={`font-poppins flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-end border-b border-gray-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-gray-500 transition-colors hover:bg-gray-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="overflow-x-auto pb-2">
      <div className="min-w-[640px]">
        <div className="bg-[#F8FBFB]">
          <div className="grid grid-cols-[70px_160px_170px_1fr_120px] gap-4 px-4 py-3 sm:px-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={`prospect-header-skeleton-${index}`}
                className="h-3 animate-pulse rounded bg-[#E5EEED]"
              />
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#EEF1F0]">
          {Array.from({ length: 4 }).map((_, rowIndex) => (
            <div
              key={`prospect-row-skeleton-${rowIndex}`}
              className="grid grid-cols-[70px_160px_170px_1fr_120px] items-center gap-4 px-4 py-4 sm:px-6"
            >
              <div className="h-4 w-6 animate-pulse rounded bg-[#E5EEED]" />
              <div className="h-4 w-24 animate-pulse rounded bg-[#E5EEED]" />
              <div className="h-4 w-28 animate-pulse rounded bg-[#E5EEED]" />
              <div className="h-4 w-40 animate-pulse rounded bg-[#E5EEED]" />
              <div className="flex gap-2">
                {Array.from({ length: 3 }).map((_, actionIndex) => (
                  <div
                    key={`prospect-action-skeleton-${rowIndex}-${actionIndex}`}
                    className="h-10 w-10 animate-pulse rounded-lg bg-[#E5EEED]"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProspectForm({
  title,
  submitLabel,
  formData,
  onChange,
  onSubmit,
  submitting,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F4F3] text-[#0A4A4A]">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#111827] sm:text-xl">
            {title}
          </h2>
          <p className="text-xs text-[#4B5563] sm:text-sm">
            Save prospect details and manage them anytime.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-bold text-[#111827]">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(event) => onChange("name", event.target.value)}
            placeholder="Enter prospect name"
            inputMode="text"
            className="w-full rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] px-4 py-3 text-sm outline-none transition-all focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A]"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-[#111827]">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            value={formData.phoneNumber}
            onChange={(event) => onChange("phoneNumber", event.target.value)}
            placeholder="Enter phone number"
            inputMode="numeric"
            maxLength={10}
            className="w-full rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] px-4 py-3 text-sm outline-none transition-all focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A]"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-bold text-[#111827]">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(event) => onChange("email", event.target.value)}
            placeholder="Enter email address"
            className="w-full rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] px-4 py-3 text-sm outline-none transition-all focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A]"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-bold text-[#111827]">
            Note
          </label>
          <textarea
            value={formData.note}
            onChange={(event) => onChange("note", event.target.value)}
            placeholder="Add note about this prospect"
            rows={5}
            className="w-full resize-none rounded-xl border border-[#DBE1E0] bg-[#FAFCFB] px-4 py-3 text-sm outline-none transition-all focus:border-[#0A4A4A] focus:ring-1 focus:ring-[#0A4A4A]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A4A4A] px-4 py-3.5 text-sm font-bold text-white transition-colors ${
          submitting ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:bg-[#083a3a]"
        }`}
      >
        <Plus className="h-4 w-4" />
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default function ProspectsPage() {
  const { trigger, clearTrigger } = useModal();
  const [activeTab, setActiveTab] = useState("view");
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [createForm, setCreateForm] = useState(getEmptyForm());
  const [editForm, setEditForm] = useState(getEmptyForm());
  const [viewingProspect, setViewingProspect] = useState(null);
  const [editingProspect, setEditingProspect] = useState(null);
  const [deletingProspect, setDeletingProspect] = useState(null);

  const fetchProspects = async (options = {}) => {
    const isRefresh = Boolean(options.refresh);

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await fetch(API, {
        method: "GET",
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to load prospects");
      }

      setProspects(Array.isArray(result.prospects) ? result.prospects : []);
    } catch (error) {
      toast.error(error.message || "Failed to load prospects");
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchProspects();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (trigger === "ADD_PROSPECT") {
      const timeoutId = window.setTimeout(() => {
        setActiveTab("create");
        clearTrigger();
      }, 0);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }
  }, [clearTrigger, trigger]);

  const handleCreateFormChange = (field, value) => {
    if (field === "name") {
      value = value.replace(/[^A-Za-z\s]/g, "");
    }

    if (field === "phoneNumber") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setCreateForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleEditFormChange = (field, value) => {
    if (field === "name") {
      value = value.replace(/[^A-Za-z\s]/g, "");
    }

    if (field === "phoneNumber") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCreateSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm(createForm);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(createForm),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to create prospect");
      }

      toast.success("Prospect created successfully");
      setCreateForm(getEmptyForm());
      setActiveTab("view");
      await fetchProspects();
    } catch (error) {
      toast.error(error.message || "Failed to create prospect");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (prospect) => {
    setEditingProspect(prospect);
    setEditForm({
      name: prospect.name || "",
      phoneNumber: prospect.phone_number || "",
      email: prospect.email || "",
      note: prospect.note || "",
    });
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm(editForm);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (!editingProspect?.id || updating) {
      return;
    }

    try {
      setUpdating(true);

      const response = await fetch(`${API}/${editingProspect.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update prospect");
      }

      toast.success("Prospect updated successfully");
      setEditingProspect(null);
      setEditForm(getEmptyForm());
      await fetchProspects();
    } catch (error) {
      toast.error(error.message || "Failed to update prospect");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingProspect?.id || deleting) {
      return;
    }

    try {
      setDeleting(true);

      const response = await fetch(`${API}/${deletingProspect.id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete prospect");
      }

      toast.success("Prospect deleted successfully");
      setDeletingProspect(null);
      await fetchProspects();
    } catch (error) {
      toast.error(error.message || "Failed to delete prospect");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="font-poppins min-h-screen w-full bg-[#F8F6F1] px-4 pb-12 pt-4 sm:px-6 md:pt-6 lg:px-[30px] xl:px-[60px] 2xl:px-[90px]">
      <div className="mb-6 rounded-2xl border border-[#DBE1E0] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#111827] sm:text-xl lg:text-2xl">
              Prospects
            </h1>
            <p className="mt-1 text-xs text-[#4B5563] sm:text-sm lg:text-base">
              Create and manage your prospect list from one place.
            </p>
          </div>

          <div className="inline-flex w-full rounded-xl bg-[#E9F4F3] p-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none ${
                activeTab === "create"
                  ? "bg-[#0A4A4A] text-white"
                  : "text-[#0A4A4A] cursor-pointer"
              }`}
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("view")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:flex-none ${
                activeTab === "view"
                  ? "bg-[#0A4A4A] text-white"
                  : "text-[#0A4A4A] cursor-pointer"
              }`}
            >
              View
            </button>
          </div>
        </div>
      </div>

      {activeTab === "create" ? (
        <div className="rounded-[24px] border border-[#DBE1E0] bg-white p-5 shadow-sm sm:p-6">
          <ProspectForm
            title="Create Prospect"
            submitLabel="Create Prospect"
            formData={createForm}
            onChange={handleCreateFormChange}
            onSubmit={handleCreateSubmit}
            submitting={submitting}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-[24px] border border-[#DBE1E0] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#EEF1F0] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 className="text-base font-bold text-[#111827] sm:text-lg lg:text-xl">
              Prospect List
            </h2>
            <button
              type="button"
              onClick={() => fetchProspects({ refresh: true })}
              disabled={refreshing || loading}
              className={`inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#D7E6E4] px-4 py-2.5 text-sm font-semibold text-[#0A4A4A] transition-colors sm:self-auto ${
                refreshing || loading
                  ? "cursor-not-allowed opacity-70"
                  : "cursor-pointer hover:bg-[#F3FAF9]"
              }`}
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="px-4 py-4 sm:px-6">
              <TableSkeleton />
            </div>
          ) : prospects.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#4B5563]">
              No prospects added yet.
            </div>
          ) : (
            <div className="overflow-x-auto pb-2">
              <table className="min-w-[640px] w-full">
                <thead className="bg-[#F8FBFB]">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-[#4B5563] sm:text-xs">
                      S.No
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-[#4B5563] sm:text-xs">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-[#4B5563] sm:text-xs">
                      Phone Number
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-[#4B5563] sm:text-xs">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-[#4B5563] sm:text-xs">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {prospects.map((prospect, index) => (
                    <tr key={prospect.id} className="border-t border-[#EEF1F0]">
                      <td className="px-4 py-4 text-xs text-[#111827] sm:text-sm">
                        {index + 1}
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-[#111827] sm:text-sm">
                        {prospect.name}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#4B5563] sm:text-sm">
                        {prospect.phone_number}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#4B5563] sm:text-sm">
                        {prospect.email}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingProspect(prospect)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D7E6E4] text-[#0A4A4A] transition-colors hover:bg-[#F3FAF9] cursor-pointer"
                            title="View"
                            aria-label="View prospect"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(prospect)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FCE4C2] text-[#B45309] transition-colors hover:bg-[#FFF7ED] cursor-pointer"
                            title="Edit"
                            aria-label="Edit prospect"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProspect(prospect)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#FECACA] text-[#DC2626] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
                            title="Delete"
                            aria-label="Delete prospect"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {viewingProspect ? (
        <ModalShell onClose={() => setViewingProspect(null)}>
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-lg font-bold text-[#111827] sm:text-xl">
                Prospect Details
              </h2>
              <p className="mt-1 text-xs text-[#4B5563] sm:text-sm">
                Full details for this prospect, including note.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-[#F8FBFB] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">Name</p>
                <p className="mt-2 text-sm font-medium text-[#111827]">{viewingProspect.name}</p>
              </div>
              <div className="rounded-xl bg-[#F8FBFB] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">Phone Number</p>
                <p className="mt-2 text-sm font-medium text-[#111827]">
                  {viewingProspect.phone_number}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FBFB] p-4 md:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">Email</p>
                <p className="mt-2 text-sm font-medium text-[#111827]">{viewingProspect.email}</p>
              </div>
              <div className="rounded-xl bg-[#F8FBFB] p-4 md:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4B5563] sm:text-xs">Note</p>
                <p className="mt-2 whitespace-pre-wrap text-sm font-medium text-[#111827]">
                  {viewingProspect.note || "No note added."}
                </p>
              </div>
            </div>
          </div>
        </ModalShell>
      ) : null}

      {editingProspect ? (
        <ModalShell onClose={() => setEditingProspect(null)}>
          <div className="p-6">
            <ProspectForm
              title="Edit Prospect"
              submitLabel="Save Changes"
              formData={editForm}
              onChange={handleEditFormChange}
              onSubmit={handleEditSubmit}
              submitting={updating}
            />
          </div>
        </ModalShell>
      ) : null}

      {deletingProspect ? (
        <ModalShell onClose={() => setDeletingProspect(null)} maxWidth="max-w-md">
          <div className="space-y-6 p-6">
            <div>
              <h2 className="text-lg font-bold text-[#111827] sm:text-xl">
                Delete Prospect
              </h2>
              <p className="mt-2 text-sm text-[#4B5563]">
                Are you sure you want to delete <span className="font-semibold">{deletingProspect.name}</span>?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeletingProspect(null)}
                className="flex-1 rounded-xl bg-[#E9F4F3] px-4 py-3 text-sm font-semibold text-[#0A4A4A] transition-colors hover:bg-[#D9EEEC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className={`flex-1 rounded-xl bg-[#DC2626] px-4 py-3 text-sm font-semibold text-white transition-colors ${
                  deleting ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:bg-[#B91C1C]"
                }`}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </ModalShell>
      ) : null}
    </div>
  );
}
