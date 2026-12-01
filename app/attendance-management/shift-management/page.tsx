"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Sun,
  Users,
  AlertTriangle,
  X,
  Moon,
  Sunset,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";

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

const initialShifts: Shift[] = [
  {
    id: 1,
    name: "Morning Shift",
    code: "MOR-01",
    start: "09:00",
    end: "18:00",
    breakTime: "60",
    employees: 25,
    status: "Active",
  },
  {
    id: 2,
    name: "Evening Shift",
    code: "EVE-01",
    start: "14:00",
    end: "22:00",
    breakTime: "45",
    employees: 12,
    status: "Active",
  },
  {
    id: 3,
    name: "Night Shift",
    code: "NGT-01",
    start: "22:00",
    end: "06:00",
    breakTime: "60",
    employees: 8,
    status: "Inactive",
  },
];

const emptyForm = {
  name: "",
  code: "",
  start: "",
  end: "",
  breakTime: "60",
  status: "Active" as "Active" | "Inactive",
};

export default function ShiftManagementPage() {
  const [shifts, setShifts] = useState<Shift[]>(initialShifts);
  const [hasLoaded, setHasLoaded] = useState(false);

  const [search, setSearch] = useState("");
  const [viewShift, setViewShift] = useState<Shift | null>(null);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [deletingShift, setDeletingShift] = useState<Shift | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Load shifts from LocalStorage
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("shifts");

      if (savedData !== null) {
        const parsedData: unknown = JSON.parse(savedData);

        if (Array.isArray(parsedData)) {
          setShifts(
            parsedData.map((shift: any) => ({
              ...shift,
              status: shift.status === "Inactive" ? "Inactive" : "Active",
            })),
          );
        } else {
          setShifts(initialShifts);
        }
      } else {
        localStorage.setItem("shifts", JSON.stringify(initialShifts));
        setShifts(initialShifts);
      }
    } catch (error) {
      console.error("Error loading shifts:", error);
      setShifts(initialShifts);
    } finally {
      setHasLoaded(true);
    }
  }, []);

  // Save shifts to LocalStorage
  useEffect(() => {
    if (!hasLoaded) return;

    try {
      localStorage.setItem("shifts", JSON.stringify(shifts));
    } catch (error) {
      console.error("Error saving shifts:", error);
    }
  }, [shifts, hasLoaded]);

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

  // Search
  const filteredShifts = shifts.filter(
    (shift) =>
      shift.name.toLowerCase().includes(search.toLowerCase()) ||
      shift.code.toLowerCase().includes(search.toLowerCase()),
  );

  // Statistics
  const activeShifts = shifts.filter(
    (shift) => shift.status === "Active",
  ).length;

  const inactiveShifts = shifts.filter(
    (shift) => shift.status === "Inactive",
  ).length;

  const assignedEmployees = shifts.reduce(
    (total, shift) => total + Number(shift.employees || 0),
    0,
  );

  // Format time
  function formatTime(time: string) {
    if (!time) return "";

    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const formattedHour = hours % 12 || 12;

    return `${String(formattedHour).padStart(2, "0")}:${String(
      minutes,
    ).padStart(2, "0")} ${period}`;
  }

  // Open Edit
  function openEdit(shift: Shift) {
    setEditingShift(shift);

    setForm({
      name: shift.name,
      code: shift.code,
      start: shift.start,
      end: shift.end,
      breakTime: shift.breakTime,
      status: shift.status,
    });
  }

  // Update Shift
  function updateShift(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingShift) return;

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();

    if (!name || !code || !form.start || !form.end) {
      showNotification("error", "Please fill all required fields.");
      return;
    }

    if (form.start === form.end) {
      showNotification("error", "Start and End Time cannot be same.");
      return;
    }

    const duplicateCode = shifts.some(
      (shift) =>
        shift.code.toLowerCase() === code.toLowerCase() &&
        shift.id !== editingShift.id,
    );

    if (duplicateCode) {
      showNotification("error", "This shift code already exists!");
      return;
    }

    setShifts((previous) =>
      previous.map((shift) =>
        shift.id === editingShift.id
          ? {
              ...shift,
              name,
              code,
              start: form.start,
              end: form.end,
              breakTime: form.breakTime,
              status: form.status,
            }
          : shift,
      ),
    );

    setEditingShift(null);
    setForm(emptyForm);

    showNotification("success", "Shift updated successfully!");
  }

  // Toggle Status
  function toggleStatus(id: number) {
    setShifts((previous) =>
      previous.map((shift) =>
        shift.id === id
          ? {
              ...shift,
              status: shift.status === "Active" ? "Inactive" : "Active",
            }
          : shift,
      ),
    );

    showNotification("success", "Shift status updated!");
  }

  // Delete Shift
  function confirmDelete() {
    if (!deletingShift) return;

    setShifts((previous) =>
      previous.filter((shift) => shift.id !== deletingShift.id),
    );

    setDeletingShift(null);
    showNotification("success", "Shift deleted successfully!");
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Notification */}
        {notification && (
          <div className="fixed right-5 top-5 z-[100] w-[calc(100%-40px)] max-w-sm">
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
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Shift Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create and manage employee working shifts.
            </p>
          </div>

          <Link
            href="/attendance-management/shift-management/add"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add New Shift
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Shifts"
            value={shifts.length}
            icon={<Clock size={22} />}
          />

          <StatCard
            title="Active Shifts"
            value={activeShifts}
            icon={<Sun size={22} />}
          />

          <StatCard
            title="Inactive Shifts"
            value={inactiveShifts}
            icon={<Moon size={22} />}
          />

          <StatCard
            title="Assigned Employees"
            value={assignedEmployees}
            icon={<Users size={22} />}
          />
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-500">
          <Search size={19} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shift name or code..."
            className="w-full text-sm outline-none"
          />
        </div>

        {/* Shift Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-bold text-slate-800">All Working Shifts</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-4">Shift Name</th>
                  <th className="p-4">Shift Code</th>
                  <th className="p-4">Working Hours</th>
                  <th className="p-4">Break</th>
                  <th className="p-4">Employees</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {!hasLoaded ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      Loading shifts...
                    </td>
                  </tr>
                ) : (
                  filteredShifts.map((shift) => (
                    <tr key={shift.id} className="hover:bg-slate-50">
                      <td className="p-4">
                        <div className="flex items-center gap-2 font-semibold text-slate-800">
                          {shift.name.toLowerCase().includes("night") ? (
                            <Moon size={17} className="text-indigo-500" />
                          ) : shift.name.toLowerCase().includes("evening") ? (
                            <Sunset size={17} className="text-orange-500" />
                          ) : (
                            <Sun size={17} className="text-amber-500" />
                          )}
                          {shift.name}
                        </div>
                      </td>

                      <td className="p-4 text-slate-500">{shift.code}</td>

                      <td className="p-4 text-slate-600">
                        {formatTime(shift.start)} - {formatTime(shift.end)}
                      </td>

                      <td className="p-4 text-slate-600">
                        {shift.breakTime} Minutes
                      </td>

                      <td className="p-4">
                        <span className="flex items-center gap-2 text-slate-600">
                          <Users size={15} />
                          {shift.employees}
                        </span>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => toggleStatus(shift.id)}
                          title="Click to change status"
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            shift.status === "Active"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {shift.status}
                        </button>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            title="View Shift"
                            onClick={() => setViewShift(shift)}
                            className="text-slate-600 hover:text-slate-900"
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            type="button"
                            title="Edit Shift"
                            onClick={() => openEdit(shift)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            type="button"
                            title="Delete Shift"
                            onClick={() => setDeletingShift(shift)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}

                {hasLoaded && filteredShifts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      No shifts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Modal */}
        {viewShift && (
          <Modal title="Shift Details" onClose={() => setViewShift(null)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Shift Name" value={viewShift.name} />
              <Detail label="Shift Code" value={viewShift.code} />
              <Detail label="Start Time" value={formatTime(viewShift.start)} />
              <Detail label="End Time" value={formatTime(viewShift.end)} />
              <Detail
                label="Break Time"
                value={`${viewShift.breakTime} Minutes`}
              />
              <Detail label="Employees" value={String(viewShift.employees)} />
              <Detail label="Status" value={viewShift.status} />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewShift(null)}
                className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
              >
                Close
              </button>
            </div>
          </Modal>
        )}

        {/* Edit Modal */}
        {editingShift && (
          <Modal title="Edit Shift" onClose={() => setEditingShift(null)}>
            <form onSubmit={updateShift}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Shift Name">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  />
                </FormField>

                <FormField label="Shift Code">
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  />
                </FormField>

                <FormField label="Start Time">
                  <input
                    required
                    type="time"
                    value={form.start}
                    onChange={(e) =>
                      setForm({ ...form, start: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  />
                </FormField>

                <FormField label="End Time">
                  <input
                    required
                    type="time"
                    value={form.end}
                    onChange={(e) => setForm({ ...form, end: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  />
                </FormField>

                <FormField label="Break Time (Minutes)">
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.breakTime}
                    onChange={(e) =>
                      setForm({ ...form, breakTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  />
                </FormField>

                <FormField label="Shift Status">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "Active" | "Inactive",
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </FormField>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingShift(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Update Shift
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* Delete Confirmation */}
        {deletingShift && (
          <Modal title="Delete Shift?" onClose={() => setDeletingShift(null)}>
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={25} />
              </div>

              <p className="pt-2 text-sm leading-6 text-slate-600">
                Are you sure you want to delete{" "}
                <strong className="text-slate-800">{deletingShift.name}</strong>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingShift(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-800">{value}</h3>
      </div>
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</div>
    </div>
  );
}
