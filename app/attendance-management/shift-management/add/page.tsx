"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import DashboardLayout from "../../../components/layout/DashboardLayout";

interface Shift {
  id: number;
  name: string;
  code: string;
  start: string;
  end: string;
  breakTime: string;
  employees: number;
  status: "Active" | "Inactive";
}

interface Notification {
  type: "success" | "error";
  message: string;
}

const initialForm = {
  name: "",
  code: "",
  start: "",
  end: "",
  breakTime: "60",
  status: "Active" as "Active" | "Inactive",
};

export default function AddShiftPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState("");
  const [notification, setNotification] = useState<Notification | null>(null);
  const [saving, setSaving] = useState(false);

  // Notification auto hide
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  function showNotification(type: "success" | "error", message: string) {
    setNotification({ type, message });
  }

  // Handle Submit
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    setErrors("");

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const breakTime = Number(form.breakTime);

    if (!name || !code || !form.start || !form.end) {
      const message = "Please fill all required fields.";
      setErrors(message);
      showNotification("error", message);
      return;
    }

    if (form.start === form.end) {
      const message = "Start Time and End Time cannot be same.";
      setErrors(message);
      showNotification("error", message);
      return;
    }

    if (!Number.isFinite(breakTime) || breakTime < 0) {
      const message = "Please enter a valid break time.";
      setErrors(message);
      showNotification("error", message);
      return;
    }

    try {
      const savedData = localStorage.getItem("shifts");
      const existing: Shift[] = savedData ? JSON.parse(savedData) : [];

      if (!Array.isArray(existing)) {
        throw new Error("Invalid shift data.");
      }

      // Duplicate Code Check
      const duplicate = existing.some(
        (shift) => shift.code?.trim().toUpperCase() === code,
      );

      if (duplicate) {
        const message = "This shift code already exists.";
        setErrors(message);
        showNotification("error", message);
        return;
      }

      // New Shift Object
      const newShift: Shift = {
        id: Date.now(),
        name,
        code,
        start: form.start,
        end: form.end,
        breakTime: String(breakTime),
        employees: 0,
        status: form.status,
      };

      // Save to LocalStorage
      const updatedShifts = [...existing, newShift];

      localStorage.setItem("shifts", JSON.stringify(updatedShifts));

      // Verify saved data
      const verifyData = localStorage.getItem("shifts");

      if (!verifyData) {
        throw new Error("Unable to verify saved data.");
      }

      const verifiedShifts: Shift[] = JSON.parse(verifyData);

      if (!verifiedShifts.some((shift) => shift.id === newShift.id)) {
        throw new Error("Shift was not saved.");
      }

      setSaving(true);
      showNotification("success", "New shift added successfully!");

      // Redirect to List Page
      setTimeout(() => {
        window.location.assign("/attendance-management/shift-management");
      }, 1200);
    } catch (error) {
      console.error("Error saving shift:", error);

      const message = "Unable to save shift. Please try again.";
      setErrors(message);
      showNotification("error", message);
      setSaving(false);
    }
  }

  // Reset Form
  function resetForm() {
    setForm(initialForm);
    setErrors("");
    setNotification(null);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Notification */}
        {notification && (
          <div className="fixed right-5 top-5 z-[100] w-[calc(100%-40px)] max-w-sm animate-in slide-in-from-right-5 fade-in duration-300">
            <div
              className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-2xl ${
                notification.type === "success"
                  ? "border-green-200"
                  : "border-red-200"
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  notification.type === "success"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {notification.type === "success" ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <AlertCircle size={24} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  className={`font-bold ${
                    notification.type === "success"
                      ? "text-green-700"
                      : "text-red-700"
                  }`}
                >
                  {notification.type === "success" ? "Success!" : "Error!"}
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  {notification.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotification(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                aria-label="Close notification"
              >
                <X size={18} />
              </button>
            </div>

            <div className="h-1 overflow-hidden rounded-b-xl bg-slate-100">
              <div
                className={`h-full ${
                  notification.type === "success"
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
                style={{
                  animation: "notificationProgress 3s linear forwards",
                }}
              />
            </div>

            <style jsx>{`
              @keyframes notificationProgress {
                from {
                  width: 100%;
                }
                to {
                  width: 0%;
                }
              }
            `}</style>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Add New Shift</h1>

            <p className="mt-1 text-sm text-slate-500">
              Create a new employee working shift.
            </p>
          </div>

          <Link
            href="/attendance-management/shift-management"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            Back to Shifts
          </Link>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Form Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Clock size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Shift Information</h2>

              <p className="text-sm text-slate-500">
                Enter the details of the new shift.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            {errors && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {errors}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Shift Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Shift Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  required
                  placeholder="Example: Morning Shift"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </div>

              {/* Shift Code */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Shift Code <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  required
                  placeholder="Example: MOR-01"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </div>

              {/* Start Time */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Start Time <span className="text-red-500">*</span>
                </label>

                <input
                  type="time"
                  required
                  value={form.start}
                  onChange={(e) => setForm({ ...form, start: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </div>

              {/* End Time */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  End Time <span className="text-red-500">*</span>
                </label>

                <input
                  type="time"
                  required
                  value={form.end}
                  onChange={(e) => setForm({ ...form, end: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </div>

              {/* Break Time */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Break Time (Minutes) <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  required
                  min="0"
                  placeholder="60"
                  value={form.breakTime}
                  onChange={(e) =>
                    setForm({ ...form, breakTime: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </div>

              {/* Shift Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Shift Status <span className="text-red-500">*</span>
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "Active" | "Inactive",
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={17} />
                Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Shift"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
