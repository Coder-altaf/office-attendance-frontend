"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Users,
  IndianRupee,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  Timer,
  X,
  AlertTriangle,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";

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

const initialRecords: Overtime[] = [
  {
    id: 1,
    employee: "Rahul Verma",
    employeeId: "EMP001",
    department: "IT",
    date: "2026-11-10",
    hours: 2,
    rate: 200,
    status: "Approved",
  },
  {
    id: 2,
    employee: "Priya Sharma",
    employeeId: "EMP002",
    department: "HR",
    date: "2026-11-10",
    hours: 1.5,
    rate: 180,
    status: "Pending",
  },
  {
    id: 3,
    employee: "Amit Singh",
    employeeId: "EMP003",
    department: "IT",
    date: "2026-11-09",
    hours: 3,
    rate: 200,
    status: "Approved",
  },
  {
    id: 4,
    employee: "Neha Gupta",
    employeeId: "EMP004",
    department: "Finance",
    date: "2026-11-08",
    hours: 2,
    rate: 150,
    status: "Rejected",
  },
];

const STORAGE_KEY = "overtimeRecords";

const emptyForm = {
  employee: "",
  employeeId: "",
  department: "",
  date: "",
  hours: "",
  rate: "",
};

export default function OvertimeManagementPage() {
  const [records, setRecords] = useState<Overtime[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [viewRecord, setViewRecord] = useState<Overtime | null>(null);
  const [editingRecord, setEditingRecord] = useState<Overtime | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<Overtime | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setRecords(Array.isArray(parsed) ? parsed : initialRecords);
      } else {
        setRecords(initialRecords);
      }
    } catch {
      setRecords(initialRecords);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records, loaded]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredRecords = useMemo(
    () =>
      records.filter((r) => {
        const q = search.toLowerCase();
        const matchesSearch =
          r.employee.toLowerCase().includes(q) ||
          r.employeeId.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q);
        return matchesSearch && (filter === "All" || r.status === filter);
      }),
    [records, search, filter],
  );

  const totalHours = records.reduce((sum, r) => sum + r.hours, 0);
  const pendingCount = records.filter((r) => r.status === "Pending").length;
  const approvedAmount = records
    .filter((r) => r.status === "Approved")
    .reduce((sum, r) => sum + r.hours * r.rate, 0);

  function openEdit(record: Overtime) {
    setEditingRecord(record);
    setForm({
      employee: record.employee,
      employeeId: record.employeeId,
      department: record.department,
      date: record.date,
      hours: String(record.hours),
      rate: String(record.rate),
    });
  }

  function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingRecord) return;

    const hours = Number(form.hours);
    const rate = Number(form.rate);

    if (
      !form.employee.trim() ||
      !form.employeeId.trim() ||
      !form.department.trim() ||
      !form.date ||
      hours <= 0 ||
      rate <= 0
    ) {
      setNotice({ type: "error", message: "Please enter all valid details." });
      return;
    }

    setRecords((prev) =>
      prev.map((r) =>
        r.id === editingRecord.id
          ? {
              ...r,
              employee: form.employee.trim(),
              employeeId: form.employeeId.trim().toUpperCase(),
              department: form.department.trim(),
              date: form.date,
              hours,
              rate,
            }
          : r,
      ),
    );
    setEditingRecord(null);
    setNotice({
      type: "success",
      message: "Overtime record updated successfully.",
    });
  }

  function updateStatus(id: number, status: Overtime["status"]) {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setNotice({
      type: "success",
      message:
        status === "Approved"
          ? "Overtime approved successfully."
          : "Overtime rejected successfully.",
    });
  }

  function confirmDelete() {
    if (!deletingRecord) return;
    setRecords((prev) => prev.filter((r) => r.id !== deletingRecord.id));
    setDeletingRecord(null);
    setNotice({
      type: "success",
      message: "Overtime record deleted successfully.",
    });
  }

  const statusClass = (status: Overtime["status"]) => {
    if (status === "Approved") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-amber-100 text-amber-700";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {notice && (
          <div className="fixed right-5 top-5 z-[100] flex max-w-sm items-center gap-3 rounded-xl border bg-white p-4 shadow-xl">
            {notice.type === "success" ? (
              <CheckCircle className="text-green-600" />
            ) : (
              <AlertTriangle className="text-red-600" />
            )}
            <p className="flex-1 text-sm font-medium text-slate-700">
              {notice.message}
            </p>
            <button onClick={() => setNotice(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Overtime Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage employee overtime hours and approvals.
            </p>
          </div>
          <Link
            href="/attendance-management/overtime-management/add"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} /> Add Overtime
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Records"
            value={records.length.toString()}
            icon={<Users />}
            color="blue"
          />
          <StatCard
            title="Total Overtime Hours"
            value={`${totalHours} hrs`}
            icon={<Clock />}
            color="purple"
          />
          <StatCard
            title="Pending Requests"
            value={pendingCount.toString()}
            icon={<Timer />}
            color="amber"
          />
          <StatCard
            title="Approved Amount"
            value={`₹${approvedAmount.toLocaleString("en-IN")}`}
            icon={<IndianRupee />}
            color="green"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-bold text-slate-800">Overtime Records</h2>
              <p className="text-sm text-slate-500">
                View and manage overtime requests.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  className="absolute left-3 top-3 text-slate-400"
                  size={18}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64 text-slate-500"
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 text-slate-500"
              >
                <option>All</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Employee",
                    "Department",
                    "Date",
                    "Hours",
                    "Rate / Hr",
                    "Total Amount",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className="px-5 py-4 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {r.employee}
                      </p>
                      <p className="text-xs text-slate-500">{r.employeeId}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{r.department}</td>
                    <td className="px-5 py-4 text-slate-600">{r.date}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">
                      {r.hours} hrs
                    </td>
                    <td className="px-5 py-4 text-slate-600">₹{r.rate}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      ₹{(r.hours * r.rate).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(r.status)}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <ActionButton
                          title="View"
                          onClick={() => setViewRecord(r)}
                        >
                          <Eye size={16} />
                        </ActionButton>
                        <ActionButton title="Edit" onClick={() => openEdit(r)}>
                          <Pencil size={16} />
                        </ActionButton>
                        <ActionButton
                          title="Delete"
                          danger
                          onClick={() => setDeletingRecord(r)}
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
                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No overtime records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredRecords.length} of {records.length} records
          </div>
        </div>

        {viewRecord && (
          <Modal title="Overtime Details" onClose={() => setViewRecord(null)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Employee Name" value={viewRecord.employee} />
              <Detail label="Employee ID" value={viewRecord.employeeId} />
              <Detail label="Department" value={viewRecord.department} />
              <Detail label="Date" value={viewRecord.date} />
              <Detail
                label="Overtime Hours"
                value={`${viewRecord.hours} hrs`}
              />
              <Detail label="Hourly Rate" value={`₹${viewRecord.rate}`} />
              <Detail
                label="Total Amount"
                value={`₹${viewRecord.hours * viewRecord.rate}`}
              />
              <Detail label="Status" value={viewRecord.status} />
            </div>
            <ModalFooter
              onCancel={() => setViewRecord(null)}
              cancelText="Close"
            />
          </Modal>
        )}

        {editingRecord && (
          <Modal title="Edit Overtime" onClose={() => setEditingRecord(null)}>
            <form onSubmit={saveEdit} className="space-y-4">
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
                <FormInput
                  label="Date"
                  type="date"
                  value={form.date}
                  onChange={(v) => setForm({ ...form, date: v })}
                />
                <FormInput
                  label="Overtime Hours"
                  type="number"
                  value={form.hours}
                  onChange={(v) => setForm({ ...form, hours: v })}
                />
                <FormInput
                  label="Hourly Rate (₹)"
                  type="number"
                  value={form.rate}
                  onChange={(v) => setForm({ ...form, rate: v })}
                />
              </div>
              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                  Update Record
                </button>
              </div>
            </form>
          </Modal>
        )}

        {deletingRecord && (
          <Modal title="Confirm Delete" onClose={() => setDeletingRecord(null)}>
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-100 p-3 text-red-600">
                <AlertTriangle size={22} />
              </div>
              <div>
                <p className="font-semibold text-slate-800">
                  Delete this overtime record?
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {deletingRecord.employee} ({deletingRecord.employeeId}) ka
                  record permanently delete ho jayega.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeletingRecord(null)}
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

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}) {
  const styles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${styles[color]}`}>{icon}</div>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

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
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 p-4">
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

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
        {label} <span className="text-red-500">*</span>
      </span>
      <input
        required
        type={type}
        min={type === "number" ? "0.01" : undefined}
        step={label === "Overtime Hours" ? "0.5" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function ModalFooter({
  onCancel,
  cancelText,
}: {
  onCancel: () => void;
  cancelText: string;
}) {
  return (
    <div className="mt-6 flex justify-end border-t pt-4">
      <button
        onClick={onCancel}
        className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
      >
        {cancelText}
      </button>
    </div>
  );
}
