"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Search,
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock,
  Download,
  Eye,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

type Attendance = {
  id: string;
  name: string;
  department: string;
  checkIn: string;
  checkOut: string;
  status: "Present" | "Late" | "Absent";
};

const initialAttendanceData: Attendance[] = [
  {
    id: "EMP001",
    name: "Rahul Kumar",
    department: "IT",
    checkIn: "09:05 AM",
    checkOut: "06:10 PM",
    status: "Present",
  },
  {
    id: "EMP002",
    name: "Priya Sharma",
    department: "HR",
    checkIn: "09:25 AM",
    checkOut: "06:00 PM",
    status: "Late",
  },
  {
    id: "EMP003",
    name: "Amit Singh",
    department: "Finance",
    checkIn: "--",
    checkOut: "--",
    status: "Absent",
  },
  {
    id: "EMP004",
    name: "Neha Gupta",
    department: "IT",
    checkIn: "08:55 AM",
    checkOut: "06:15 PM",
    status: "Present",
  },
  {
    id: "EMP005",
    name: "Vikas Kumar",
    department: "Sales",
    checkIn: "09:10 AM",
    checkOut: "--",
    status: "Present",
  },
  {
    id: "EMP006",
    name: "Pooja Singh",
    department: "HR",
    checkIn: "--",
    checkOut: "--",
    status: "Absent",
  },
];

export default function AttendancePage() {
  const [attendanceData, setAttendanceData] = useState<Attendance[]>(
    initialAttendanceData,
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [date, setDate] = useState("2026-11-11");

  // Modal States
  const [modalType, setModalType] = useState<"view" | "edit" | null>(null);

  const [selectedAttendance, setSelectedAttendance] =
    useState<Attendance | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Edit Form
  const [formData, setFormData] = useState<Attendance>({
    id: "",
    name: "",
    department: "",
    checkIn: "--",
    checkOut: "--",
    status: "Present",
  });

  // Search and Filter
  const filteredData = useMemo(() => {
    return attendanceData.filter((employee) => {
      const matchesSearch =
        `${employee.name} ${employee.id} ${employee.department}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || employee.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [attendanceData, search, statusFilter]);

  // Statistics
  const present = attendanceData.filter(
    (item) => item.status === "Present",
  ).length;

  const late = attendanceData.filter((item) => item.status === "Late").length;

  const absent = attendanceData.filter(
    (item) => item.status === "Absent",
  ).length;

  // View Attendance
  const handleView = (employee: Attendance) => {
    setSelectedAttendance(employee);
    setModalType("view");
  };

  // Edit Attendance
  const handleEdit = (employee: Attendance) => {
    setFormData({ ...employee });
    setModalType("edit");
  };

  // Update Attendance
  const handleUpdate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setAttendanceData((prev) =>
      prev.map((employee) =>
        employee.id === formData.id ? formData : employee,
      ),
    );

    setModalType(null);
    setSelectedAttendance(null);

    alert("Attendance updated successfully!");
  };

  // Open Delete Popup
  const openDeleteModal = (id: string) => {
    setModalType(null);
    setSelectedAttendance(null);
    setDeleteId(id);
  };

  // Confirm Delete
  const handleDelete = () => {
    if (deleteId === null) return;

    setAttendanceData((prev) =>
      prev.filter((employee) => employee.id !== deleteId),
    );

    setDeleteId(null);
  };

  // Close View/Edit Modal
  const closeModal = () => {
    setModalType(null);
    setSelectedAttendance(null);
  };

  // Close Delete Modal
  const closeDeleteModal = () => {
    setDeleteId(null);
  };

  // Export CSV
  const exportCSV = () => {
    const headers = [
      "Employee ID",
      "Name",
      "Department",
      "Check In",
      "Check Out",
      "Status",
    ];

    const rows = filteredData.map((item) => [
      item.id,
      item.name,
      item.department,
      item.checkIn,
      item.checkOut,
      item.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "attendance-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Attendance Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor and manage daily employee attendance.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Download size={18} />
            Export Report
          </button>
        </div>

        {/* Date Filter */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <CalendarDays className="text-blue-600" size={21} />

          <span className="text-sm font-semibold text-slate-700">
            Attendance Date:
          </span>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
          />
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Employees",
              value: attendanceData.length,
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              title: "Present",
              value: present,
              icon: UserCheck,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              title: "Late Arrival",
              value: late,
              icon: Clock,
              color: "text-orange-600",
              bg: "bg-orange-50",
            },
            {
              title: "Absent",
              value: absent,
              icon: UserX,
              color: "text-red-600",
              bg: "bg-red-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.title}</p>

                  <div className={`rounded-xl p-3 ${item.bg}`}>
                    <Icon size={21} className={item.color} />
                  </div>
                </div>

                <h2 className="mt-3 text-3xl font-bold text-slate-800">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Attendance Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Table Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h2 className="font-bold text-slate-800">
                Daily Attendance Records
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Selected date: {date}
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Check In</th>
                  <th className="px-6 py-4">Check Out</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredData.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">
                        {employee.name}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        {employee.id}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {employee.department}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {employee.checkIn}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {employee.checkOut}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          employee.status === "Present"
                            ? "bg-green-50 text-green-700"
                            : employee.status === "Late"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* View */}
                        <button
                          type="button"
                          title="View Attendance"
                          onClick={() => handleView(employee)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          title="Edit Attendance"
                          onClick={() => handleEdit(employee)}
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        >
                          <Pencil size={18} />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete Attendance"
                          onClick={() => openDeleteModal(employee.id)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredData.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-sm text-slate-500"
                    >
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredData.length} of {attendanceData.length} records
          </div>
        </div>

        {/* VIEW / EDIT MODAL */}
        {modalType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
              {/* Modal Header */}
              <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
                <h2 className="text-lg font-bold text-slate-800">
                  {modalType === "view"
                    ? "Attendance Details"
                    : "Edit Attendance"}
                </h2>

                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* View Modal */}
              {modalType === "view" && selectedAttendance && (
                <div className="space-y-5 p-6">
                  <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                      {selectedAttendance.name.charAt(0)}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800">
                        {selectedAttendance.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {selectedAttendance.id}
                      </p>
                    </div>
                  </div>

                  <Detail
                    label="Employee Name"
                    value={selectedAttendance.name}
                  />

                  <Detail label="Employee ID" value={selectedAttendance.id} />

                  <Detail
                    label="Department"
                    value={selectedAttendance.department}
                  />

                  <Detail label="Attendance Date" value={date} />

                  <Detail
                    label="Check In Time"
                    value={selectedAttendance.checkIn}
                  />

                  <Detail
                    label="Check Out Time"
                    value={selectedAttendance.checkOut}
                  />

                  <div>
                    <p className="text-xs text-slate-500">Attendance Status</p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedAttendance.status === "Present"
                          ? "bg-green-50 text-green-700"
                          : selectedAttendance.status === "Late"
                            ? "bg-orange-50 text-orange-700"
                            : "bg-red-50 text-red-700"
                      }`}
                    >
                      {selectedAttendance.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-full rounded-xl bg-slate-800 py-3 font-semibold text-white hover:bg-slate-900"
                  >
                    Close
                  </button>
                </div>
              )}

              {/* Edit Modal */}
              {modalType === "edit" && (
                <form onSubmit={handleUpdate} className="space-y-4 p-6">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Employee Name
                    </label>

                    <input
                      value={formData.name}
                      disabled
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Employee ID
                    </label>

                    <input
                      value={formData.id}
                      disabled
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Department
                    </label>

                    <input
                      value={formData.department}
                      disabled
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Check In Time
                    </label>

                    <input
                      type="text"
                      placeholder="09:00 AM"
                      value={formData.checkIn}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          checkIn: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Check Out Time
                    </label>

                    <input
                      type="text"
                      placeholder="06:00 PM"
                      value={formData.checkOut}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          checkOut: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Attendance Status
                    </label>

                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value as Attendance["status"],
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 text-slate-500"
                    >
                      <option value="Present">Present</option>
                      <option value="Late">Late</option>
                      <option value="Absent">Absent</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="w-1/2 rounded-xl border border-slate-200 py-3 font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="w-1/2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {/* Separate from View/Edit Modal */}

        {deleteId !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
              {/* Delete Icon */}
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={30} className="text-red-600" />
              </div>

              {/* Title */}
              <h2 className="mt-5 text-center text-xl font-bold text-slate-800">
                Delete Attendance?
              </h2>

              {/* Description */}
              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                Are you sure you want to delete this attendance record? This
                action cannot be undone.
              </p>

              {/* Buttons */}
              <div className="mt-7 flex gap-3">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  className="w-1/2 rounded-xl border border-slate-200 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-1/2 rounded-xl bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Detail Component
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}
