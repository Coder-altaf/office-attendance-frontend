"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import DashboardLayout from "../../../components/layout/DashboardLayout";

interface Holiday {
  id: number;
  name: string;
  date: string;
  type: "National" | "Festival" | "Company";
  description: string;
}

const STORAGE_KEY = "companyHolidays";

const initialForm = {
  name: "",
  date: "",
  type: "National" as Holiday["type"],
  description: "",
};

export default function AddHolidayPage() {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name || !form.date) {
      setNotice("Please enter holiday name and date.");
      return;
    }

    setSaving(true);

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const holidays: Holiday[] = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(holidays)) {
        throw new Error("Invalid holiday data.");
      }

      const duplicate = holidays.some(
        (h) =>
          h.name.toLowerCase() === name.toLowerCase() && h.date === form.date,
      );

      if (duplicate) {
        setNotice("This holiday already exists on the selected date.");
        setSaving(false);
        return;
      }

      const newHoliday: Holiday = {
        id: Date.now(),
        name,
        date: form.date,
        type: form.type,
        description,
      };

      const updated = [...holidays, newHoliday].sort((a, b) =>
        a.date.localeCompare(b.date),
      );

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      const verified: Holiday[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]",
      );
      if (!verified.some((h) => h.id === newHoliday.id)) {
        throw new Error("Unable to verify saved holiday.");
      }

      setShowSuccess(true);

      setTimeout(() => {
        window.location.assign("/attendance-management/holiday-calendar");
      }, 1400);
    } catch (error) {
      console.error("Holiday save error:", error);
      setNotice("Unable to save holiday. Please try again.");
      setSaving(false);
    }
  }

  function resetForm() {
    setForm(initialForm);
    setNotice(null);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {notice && (
          <div className="fixed right-5 top-5 z-[120] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-2xl border border-red-200 bg-white p-4 shadow-2xl">
            <div className="rounded-full bg-red-100 p-2 text-red-600">
              <AlertCircle size={22} />
            </div>
            <p className="flex-1 text-sm font-medium text-slate-700">
              {notice}
            </p>
            <button onClick={() => setNotice(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        {showSuccess && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 size={42} />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-800">
                Holiday Added!
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                <strong className="text-slate-700">{form.name}</strong> has been
                saved successfully.
              </p>
              <div className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                Redirecting to Holiday Calendar...
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Add Holiday</h1>
            <p className="mt-1 text-sm text-slate-500">
              Add a new holiday to your company calendar.
            </p>
          </div>

          <Link
            href="/attendance-management/holiday-calendar"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={18} /> Back to Holidays
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Holiday Information</h2>
              <p className="text-sm text-slate-500">
                Enter the holiday details below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-slate-500">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Holiday Name *
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Example: Republic Day"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-slate-500"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Holiday Date *
                </span>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Holiday Type *
                </span>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as Holiday["type"],
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="National">National Holiday</option>
                  <option value="Festival">Festival</option>
                  <option value="Company">Company Holiday</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </span>
                <input
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Enter holiday description"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">Note</p>
              <p className="mt-1 text-sm text-blue-700">
                Holiday will be added to the company holiday calendar after
                saving.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={17} /> Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} /> {saving ? "Saving..." : "Save Holiday"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
