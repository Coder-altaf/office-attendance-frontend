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

interface Overtime {
  id: number;
  employee: string;
  employeeId: string;
  department: string;
  date: string;
  hours: number;
  rate: number;
  status: "Pending" | "Approved" | "Rejected";
}

const STORAGE_KEY = "overtimeRecords";

const emptyForm = {
  employee: "",
  employeeId: "",
  department: "",
  date: "",
  hours: "",
  rate: "",
};

export default function AddOvertimePage() {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    const employee = form.employee.trim();
    const employeeId = form.employeeId.trim().toUpperCase();
    const department = form.department.trim();
    const hours = Number(form.hours);
    const rate = Number(form.rate);

    if (!employee || !employeeId || !department || !form.date) {
      setNotice({ type: "error", message: "Please fill all required fields." });
      return;
    }

    if (
      !Number.isFinite(hours) ||
      hours <= 0 ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      setNotice({
        type: "error",
        message: "Hours and hourly rate must be greater than zero.",
      });
      return;
    }

    setSaving(true);

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const records: Overtime[] = saved ? JSON.parse(saved) : [];

      if (!Array.isArray(records)) {
        throw new Error("Invalid overtime records.");
      }

      const duplicate = records.some(
        (record) =>
          record.employeeId.toLowerCase() === employeeId.toLowerCase() &&
          record.date === form.date,
      );

      if (duplicate) {
        setNotice({
          type: "error",
          message:
            "This employee already has an overtime record for this date.",
        });
        setSaving(false);
        return;
      }

      const newRecord: Overtime = {
        id: Date.now(),
        employee,
        employeeId,
        department,
        date: form.date,
        hours,
        rate,
        status: "Pending",
      };

      const updatedRecords = [newRecord, ...records];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));

      const verify = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!verify.some((record: Overtime) => record.id === newRecord.id)) {
        throw new Error("Record could not be verified.");
      }

      setNotice({ type: "success", message: "Overtime added successfully!" });

      setTimeout(() => {
        window.location.assign("/attendance-management/overtime-management");
      }, 1000);
    } catch (error) {
      console.error("Unable to save overtime:", error);
      setNotice({
        type: "error",
        message: "Unable to save overtime. Please try again.",
      });
      setSaving(false);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setNotice(null);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {notice && (
          <div className="fixed right-5 top-5 z-[100] flex max-w-sm items-center gap-3 rounded-xl border bg-white p-4 shadow-xl">
            {notice.type === "success" ? (
              <CheckCircle2 className="text-green-600" />
            ) : (
              <AlertCircle className="text-red-600" />
            )}
            <p className="flex-1 text-sm font-medium text-slate-700">
              {notice.message}
            </p>
            <button type="button" onClick={() => setNotice(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Add Overtime</h1>
            <p className="mt-1 text-sm text-slate-500">
              Create a new employee overtime record.
            </p>
          </div>

          <Link
            href="/attendance-management/overtime-management"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={18} /> Back to Overtime
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Clock size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Overtime Information</h2>
              <p className="text-sm text-slate-500">
                Enter employee and overtime details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 text-slate-500">
              <FormField
                label="Employee Name"
                value={form.employee}
                onChange={(v) => setForm({ ...form, employee: v })}
                placeholder="Enter employee name"
              />

              <FormField
                label="Employee ID"
                value={form.employeeId}
                onChange={(v) => setForm({ ...form, employeeId: v })}
                placeholder="Example: EMP001"
              />

              <FormField
                label="Department"
                value={form.department}
                onChange={(v) => setForm({ ...form, department: v })}
                placeholder="Enter department"
              />

              <FormField
                label="Overtime Date"
                type="date"
                value={form.date}
                onChange={(v) => setForm({ ...form, date: v })}
              />

              <FormField
                label="Overtime Hours"
                type="number"
                min="0.5"
                step="0.5"
                value={form.hours}
                onChange={(v) => setForm({ ...form, hours: v })}
                placeholder="Example: 2"
              />

              <FormField
                label="Hourly Rate (₹)"
                type="number"
                min="1"
                value={form.rate}
                onChange={(v) => setForm({ ...form, rate: v })}
                placeholder="Example: 200"
              />
            </div>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-800">
                Approval Status
              </p>
              <p className="mt-1 text-sm text-blue-700">
                New overtime requests will automatically be saved as Pending.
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
                <Save size={17} /> {saving ? "Saving..." : "Save Overtime"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  min?: string;
  step?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label} <span className="text-red-500">*</span>
      </span>
      <input
        required
        type={type}
        value={value}
        min={min}
        step={step}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}
