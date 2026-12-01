"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  Users,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";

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

const initialRequests: LeaveRequest[] = [
  {
    id: 1,
    employee: "Rahul Verma",
    employeeId: "EMP001",
    department: "IT",
    leaveType: "Casual Leave",
    fromDate: "2026-11-16",
    toDate: "2026-11-17",
    days: 2,
    reason: "Personal work",
    status: "Pending",
  },
  {
    id: 2,
    employee: "Priya Sharma",
    employeeId: "EMP002",
    department: "HR",
    leaveType: "Sick Leave",
    fromDate: "2026-11-10",
    toDate: "2026-11-10",
    days: 1,
    reason: "Not feeling well",
    status: "Approved",
  },
  {
    id: 3,
    employee: "Amit Singh",
    employeeId: "EMP003",
    department: "IT",
    leaveType: "Earned Leave",
    fromDate: "2026-11-20",
    toDate: "2026-11-22",
    days: 3,
    reason: "Family function",
    status: "Rejected",
  },
];

const emptyForm = {
  employee: "",
  employeeId: "",
  department: "",
  leaveType: "Casual Leave" as LeaveRequest["leaveType"],
  fromDate: "",
  toDate: "",
  days: "",
  reason: "",
};

export default function LeaveRequestsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [viewRequest, setViewRequest] = useState<LeaveRequest | null>(null);
  const [editingRequest, setEditingRequest] = useState<LeaveRequest | null>(
    null,
  );
  const [deletingRequest, setDeletingRequest] = useState<LeaveRequest | null>(
    null,
  );

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // Load data from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);
        setRequests(Array.isArray(parsed) ? parsed : initialRequests);
      } else {
        setRequests(initialRequests);
      }
    } catch {
      setRequests(initialRequests);
    }

    setLoaded(true);
  }, []);

  // Save data to LocalStorage
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    }
  }, [requests, loaded]);

  // Search and filter
  const filteredRequests = useMemo(() => {
    const query = search.toLowerCase();

    return requests.filter((r) => {
      const matchesSearch =
        r.employee.toLowerCase().includes(query) ||
        r.employeeId.toLowerCase().includes(query) ||
        r.department.toLowerCase().includes(query);

      const matchesStatus = filter === "All" || r.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, filter]);

  // Dashboard statistics
  const pending = requests.filter((r) => r.status === "Pending").length;
  const approved = requests.filter((r) => r.status === "Approved").length;
  const rejected = requests.filter((r) => r.status === "Rejected").length;
  const totalDays = requests.reduce((sum, r) => sum + r.days, 0);

  // Open edit modal
  function openEdit(request: LeaveRequest) {
    setEditingRequest(request);

    setForm({
      employee: request.employee,
      employeeId: request.employeeId,
      department: request.department,
      leaveType: request.leaveType,
      fromDate: request.fromDate,
      toDate: request.toDate,
      days: String(request.days),
      reason: request.reason,
    });

    setError("");
  }

  // Save edited request
  function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingRequest) return;

    const days = Number(form.days);

    if (
      !form.employee.trim() ||
      !form.employeeId.trim() ||
      !form.department.trim() ||
      !form.fromDate ||
      !form.toDate ||
      !Number.isFinite(days) ||
      days <= 0
    ) {
      setError("Please fill all required fields correctly.");
      return;
    }

    if (form.toDate < form.fromDate) {
      setError("To Date cannot be earlier than From Date.");
      return;
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === editingRequest.id
          ? {
              ...r,
              ...form,
              employee: form.employee.trim(),
              employeeId: form.employeeId.trim().toUpperCase(),
              department: form.department.trim(),
              days,
            }
          : r,
      ),
    );

    setEditingRequest(null);
    setError("");
  }

  // Approve or Reject request
  function updateStatus(id: number, status: LeaveRequest["status"]) {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r)),
    );
  }

  // Delete request
  function confirmDelete() {
    if (!deletingRequest) return;

    setRequests((prev) => prev.filter((r) => r.id !== deletingRequest.id));

    setDeletingRequest(null);
  }

  // Date format
  function formatDate(date: string) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const statusStyle: Record<LeaveRequest["status"], string> = {
    Pending: "bg-amber-100 text-amber-700",
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Leave Requests
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View and manage employee leave applications.
            </p>
          </div>

          <Link
            href="/leave-management/leave-requests/add"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Leave
          </Link>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Requests"
            value={requests.length}
            icon={<Users />}
            color="blue"
          />

          <StatCard
            title="Pending Requests"
            value={pending}
            icon={<Clock />}
            color="amber"
          />

          <StatCard
            title="Approved Requests"
            value={approved}
            icon={<CheckCircle />}
            color="green"
          />

          <StatCard
            title="Total Leave Days"
            value={totalDays}
            icon={<CalendarDays />}
            color="purple"
          />
        </div>

        {/* LEAVE REQUEST TABLE */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* SEARCH AND FILTER */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-bold text-slate-800">All Leave Requests</h2>

              <p className="text-sm text-slate-500">
                {rejected} rejected request{rejected === 1 ? "" : "s"}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Employee",
                    "Department",
                    "Leave Type",
                    "From Date",
                    "To Date",
                    "Days",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="px-5 py-4 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {r.employee}
                      </p>

                      <p className="text-xs text-slate-500">{r.employeeId}</p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">{r.department}</td>

                    <td className="px-5 py-4 text-slate-600">{r.leaveType}</td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(r.fromDate)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(r.toDate)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {r.days}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[r.status]}`}
                      >
                        {r.status}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <ActionButton
                          title="View"
                          onClick={() => setViewRequest(r)}
                        >
                          <Eye size={16} />
                        </ActionButton>

                        <ActionButton title="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={16} />
                        </ActionButton>

                        <ActionButton
                          title="Delete"
                          danger
                          onClick={() => setDeletingRequest(r)}
                        >
                          <Trash2 size={16} />
                        </ActionButton>

                        {r.status === "Pending" && (
                          <>
                            <ActionButton
                              title="Approve"
                              success
                              onClick={() => updateStatus(r.id, "Approved")}
                            >
                              <CheckCircle size={16} />
                            </ActionButton>

                            <ActionButton
                              title="Reject"
                              danger
                              onClick={() => updateStatus(r.id, "Rejected")}
                            >
                              <XCircle size={16} />
                            </ActionButton>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}
          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredRequests.length} of {requests.length} requests
          </div>
        </div>

        {/* VIEW MODAL */}
        {viewRequest && (
          <Modal
            title="Leave Request Details"
            onClose={() => setViewRequest(null)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Employee Name" value={viewRequest.employee} />

              <Detail label="Employee ID" value={viewRequest.employeeId} />

              <Detail label="Department" value={viewRequest.department} />

              <Detail label="Leave Type" value={viewRequest.leaveType} />

              <Detail
                label="From Date"
                value={formatDate(viewRequest.fromDate)}
              />

              <Detail label="To Date" value={formatDate(viewRequest.toDate)} />

              <Detail label="Total Days" value={String(viewRequest.days)} />

              <Detail label="Status" value={viewRequest.status} />

              <div className="sm:col-span-2">
                <Detail label="Reason" value={viewRequest.reason || "-"} />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setViewRequest(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
          </Modal>
        )}

        {/* EDIT MODAL */}
        {editingRequest && (
          <Modal
            title="Edit Leave Request"
            onClose={() => {
              setEditingRequest(null);
              setError("");
            }}
          >
            <form onSubmit={saveEdit} className="space-y-4">
              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Employee Name"
                  value={form.employee}
                  onChange={(v) => setForm({ ...form, employee: v })}
                />

                <FormInput
                  label="Employee ID"
                  value={form.employeeId}
                  onChange={(v) => setForm({ ...form, employeeId: v })}
                />

                <FormInput
                  label="Department"
                  value={form.department}
                  onChange={(v) => setForm({ ...form, department: v })}
                />

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-700">
                    Leave Type
                  </span>

                  <select
                    value={form.leaveType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        leaveType: e.target.value as LeaveRequest["leaveType"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option>Casual Leave</option>
                    <option>Sick Leave</option>
                    <option>Earned Leave</option>
                    <option>Unpaid Leave</option>
                  </select>
                </label>

                <FormInput
                  label="From Date"
                  type="date"
                  value={form.fromDate}
                  onChange={(v) => setForm({ ...form, fromDate: v })}
                />

                <FormInput
                  label="To Date"
                  type="date"
                  value={form.toDate}
                  onChange={(v) => setForm({ ...form, toDate: v })}
                />

                <FormInput
                  label="Total Days"
                  type="number"
                  value={form.days}
                  onChange={(v) => setForm({ ...form, days: v })}
                />

                <FormInput
                  label="Reason"
                  value={form.reason}
                  onChange={(v) => setForm({ ...form, reason: v })}
                />
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRequest(null);
                    setError("");
                  }}
                  className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {deletingRequest && (
          <Modal
            title="Delete Leave Request?"
            onClose={() => setDeletingRequest(null)}
          >
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-100 p-3 text-red-600">
                <AlertTriangle size={22} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  Are you sure you want to delete this request?
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  <strong>{deletingRequest.employee}</strong>&apos;s leave
                  request will be permanently deleted.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeletingRequest(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Yes, Delete
              </button>
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
}

// STAT CARD COMPONENT
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  const styles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-800">{value}</h3>
      </div>

      <div className={`rounded-xl p-3 ${styles[color]}`}>{icon}</div>
    </div>
  );
}

// ACTION BUTTON COMPONENT
function ActionButton({
  children,
  title,
  onClick,
  danger,
  success,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  success?: boolean;
}) {
  const style = danger
    ? "text-red-600 hover:bg-red-50"
    : success
      ? "text-green-600 hover:bg-green-50"
      : "text-slate-500 hover:bg-blue-50 hover:text-blue-600";

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`rounded-lg p-2 transition ${style}`}
    >
      {children}
    </button>
  );
}

// MODAL COMPONENT
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// DETAIL COMPONENT
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

// FORM INPUT COMPONENT
function FormInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label} *
      </span>

      <input
        required
        type={type}
        min={type === "number" ? "0.5" : undefined}
        step={type === "number" ? "0.5" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
      />
    </label>
  );
}
