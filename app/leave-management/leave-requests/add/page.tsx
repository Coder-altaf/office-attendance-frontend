"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  AlertTriangle,
  X,
  Save,
} from "lucide-react";
import DashboardLayout from "../../../components/layout/DashboardLayout";

interface LeaveRequest {
  id: number;
  employee: string;
  employeeId: string;
  department: string;
  leaveType: "Casual Leave" | "Sick Leave" | "Earned Leave" | "Unpaid Leave";
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

const STORAGE_KEY = "leaveRequests";

type Notice = {
  type: "success" | "error";
  message: string;
};

export default function AddLeavePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    employee: "",
    employeeId: "",
    department: "",
    leaveType: "Casual Leave",
    fromDate: "",
    toDate: "",
    reason: "",
  });

  const [notice, setNotice] = useState<Notice | null>(null);
  const [saving, setSaving] = useState(false);

  // Auto hide notification
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notice]);

  // Calculate leave days
  const calculatedDays =
    form.fromDate && form.toDate && form.toDate >= form.fromDate
      ? Math.floor(
          (new Date(form.toDate + "T00:00:00").getTime() -
            new Date(form.fromDate + "T00:00:00").getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    if (
      !form.employee.trim() ||
      !form.employeeId.trim() ||
      !form.department.trim() ||
      !form.fromDate ||
      !form.toDate ||
      !form.reason.trim()
    ) {
      setNotice({
        type: "error",
        message: "Please fill all required fields.",
      });
      return;
    }

    if (form.toDate < form.fromDate) {
      setNotice({
        type: "error",
        message: "To Date cannot be earlier than From Date.",
      });
      return;
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      let existingRequests: LeaveRequest[] = [];

      if (saved) {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
          throw new Error("Invalid leave request data.");
        }

        existingRequests = parsed;
      }

      const newRequest: LeaveRequest = {
        id: Date.now(),
        employee: form.employee.trim(),
        employeeId: form.employeeId.trim().toUpperCase(),
        department: form.department.trim(),
        leaveType: form.leaveType as LeaveRequest["leaveType"],
        fromDate: form.fromDate,
        toDate: form.toDate,
        days: calculatedDays,
        reason: form.reason.trim(),
        status: "Pending",
      };

      // Add new request without deleting existing records
      const updatedRequests = [...existingRequests, newRequest];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRequests));

      // Send success message to list page
      sessionStorage.setItem(
        "leaveRequestNotice",
        "Leave request added successfully!",
      );

      setSaving(true);

      setNotice({
        type: "success",
        message: "Leave request added successfully!",
      });

      // Redirect to Leave Requests page
      setTimeout(() => {
        router.push("/leave-management/leave-requests");
      }, 1200);
    } catch (error) {
      console.error("Leave save error:", error);

      setNotice({
        type: "error",
        message: "Unable to save leave request. Please try again.",
      });

      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* SUCCESS / ERROR TOAST */}
        {notice && (
          <div
            className={`fixed right-5 top-5 z-[200] flex w-full max-w-sm items-center gap-3 rounded-xl border bg-white p-4 shadow-xl ${
              notice.type === "success" ? "border-green-100" : "border-red-100"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle size={24} className="shrink-0 text-green-600" />
            ) : (
              <AlertTriangle size={24} className="shrink-0 text-red-600" />
            )}

            <p className="flex-1 text-sm font-medium text-slate-700">
              {notice.message}
            </p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Add Leave Request
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create a new employee leave application.
            </p>
          </div>

          <Link
            href="/leave-management/leave-requests"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            Back to Leave Requests
          </Link>
        </div>

        {/* FORM */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Leave Information</h2>
              <p className="text-sm text-slate-500">
                Enter employee and leave details.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-5 md:p-7">
            {/* EMPLOYEE DETAILS */}
            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
                Employee Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                  label="Employee Name"
                  name="employee"
                  value={form.employee}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                />

                <FormField
                  label="Employee ID"
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  placeholder="Example: EMP001"
                />

                <FormField
                  label="Department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="Example: IT"
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Leave Type *
                  </label>

                  <select
                    required
                    name="leaveType"
                    value={form.leaveType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="Casual Leave">Casual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Earned Leave">Earned Leave</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* LEAVE DATES */}
            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
                Leave Dates
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                  label="From Date"
                  name="fromDate"
                  type="date"
                  value={form.fromDate}
                  onChange={handleChange}
                />

                <FormField
                  label="To Date"
                  name="toDate"
                  type="date"
                  min={form.fromDate || undefined}
                  value={form.toDate}
                  onChange={handleChange}
                />

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 md:col-span-2">
                  <p className="text-sm font-medium text-blue-700">
                    Total Leave Days
                  </p>
                  <p className="mt-1 text-2xl font-bold text-blue-800">
                    {calculatedDays > 0 ? calculatedDays : 0} Days
                  </p>
                  <p className="mt-1 text-xs text-blue-600">
                    Automatically calculated including From Date and To Date.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* REASON */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Reason for Leave *
              </label>

              <textarea
                required
                name="reason"
                rows={4}
                value={form.reason}
                onChange={handleChange}
                placeholder="Enter reason for leave..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* STATUS INFO */}
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-800">
                Leave Status: Pending
              </p>
              <p className="mt-1 text-xs text-amber-700">
                New leave requests will be submitted with Pending status.
              </p>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
              <Link
                href="/leave-management/leave-requests"
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving || calculatedDays <= 0}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Leave"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

// FORM FIELD COMPONENT
function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
  placeholder?: string;
  type?: string;
  min?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label} *
      </label>

      <input
        required
        type={type}
        name={name}
        value={value}
        min={min}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
      />
    </div>
  );
}
