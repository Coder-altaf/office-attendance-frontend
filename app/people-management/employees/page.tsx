"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Search,
  Filter,
  Eye,
  Pencil,
  Trash2,
  Download,
  CalendarDays,
  Building2,
  ChevronDown,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  status: "Active" | "Inactive";
  [key: string]: any;
};

// Default sample employees
const initialEmployees: Employee[] = [
  {
    id: "EMP001",
    name: "Rahul Kumar",
    email: "rahul@company.com",
    phone: "9876543210",
    department: "IT",
    designation: "Software Developer",
    joiningDate: "2025-01-15",
    status: "Active",
  },
  {
    id: "EMP002",
    name: "Priya Sharma",
    email: "priya@company.com",
    phone: "9876543211",
    department: "HR",
    designation: "HR Manager",
    joiningDate: "2025-02-10",
    status: "Active",
  },
  {
    id: "EMP003",
    name: "Amit Singh",
    email: "amit@company.com",
    phone: "9876543212",
    department: "Finance",
    designation: "Accountant",
    joiningDate: "2024-11-20",
    status: "Inactive",
  },
  {
    id: "EMP004",
    name: "Neha Verma",
    email: "neha@company.com",
    phone: "9876543213",
    department: "Marketing",
    designation: "Marketing Executive",
    joiningDate: "2025-04-05",
    status: "Active",
  },
  {
    id: "EMP005",
    name: "Arjun Kumar",
    email: "arjun@company.com",
    phone: "9876543214",
    department: "IT",
    designation: "Frontend Developer",
    joiningDate: "2025-05-12",
    status: "Active",
  },
  {
    id: "EMP006",
    name: "Anjali Gupta",
    email: "anjali@company.com",
    phone: "9876543215",
    department: "HR",
    designation: "HR Executive",
    joiningDate: "2025-06-20",
    status: "Inactive",
  },
];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [storageLoaded, setStorageLoaded] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [department, setDepartment] = useState("All");

  const [modalType, setModalType] = useState<"view" | "edit" | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Employee>({
    id: "",
    name: "",
    email: "",
    phone: "",
    department: "IT",
    designation: "",
    joiningDate: "",
    status: "Active",
  });

  // Load employees from LocalStorage
  useEffect(() => {
    try {
      const savedEmployees = localStorage.getItem("employees");

      if (savedEmployees !== null) {
        const parsedEmployees = JSON.parse(savedEmployees);

        setEmployees(
          Array.isArray(parsedEmployees) ? parsedEmployees : initialEmployees,
        );
      } else {
        setEmployees(initialEmployees);
      }
    } catch (error) {
      console.error("Unable to load employees:", error);
      setEmployees(initialEmployees);
    } finally {
      setStorageLoaded(true);
    }
  }, []);

  // Save employees whenever the list changes
  useEffect(() => {
    if (!storageLoaded) return;

    try {
      localStorage.setItem("employees", JSON.stringify(employees));
    } catch (error) {
      console.error("Unable to save employees:", error);
      alert("Unable to save employee data in browser storage.");
    }
  }, [employees, storageLoaded]);

  // Search and filters
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (employee.name || "").toLowerCase().includes(searchText) ||
        (employee.id || "").toLowerCase().includes(searchText) ||
        (employee.email || "").toLowerCase().includes(searchText) ||
        (employee.phone || "").includes(search);

      const matchesStatus = status === "All" || employee.status === status;

      const matchesDepartment =
        department === "All" || employee.department === department;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [employees, search, status, department]);

  // Statistics
  const activeCount = employees.filter(
    (employee) => employee.status === "Active",
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "Inactive",
  ).length;

  const departments = [
    "All",
    ...Array.from(
      new Set(employees.map((employee) => employee.department).filter(Boolean)),
    ),
  ];

  // View employee
  const handleView = (employee: Employee) => {
    setSelectedEmployee(employee);
    setModalType("view");
  };

  // Edit employee
  const handleEdit = (employee: Employee) => {
    setFormData({ ...employee });
    setModalType("edit");
  };

  // Update employee
  const handleUpdate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setEmployees((prev) =>
      prev.map((employee) =>
        employee.id === formData.id ? { ...employee, ...formData } : employee,
      ),
    );

    setModalType(null);
    setSelectedEmployee(null);

    alert("Employee updated successfully!");
  };

  // Open delete confirmation
  const openDeleteModal = (id: string) => {
    setModalType(null);
    setSelectedEmployee(null);
    setDeleteId(id);
  };

  // Confirm delete
  const handleDelete = () => {
    if (deleteId === null) return;

    setEmployees((prev) => prev.filter((employee) => employee.id !== deleteId));

    setDeleteId(null);
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedEmployee(null);
  };

  const closeDeleteModal = () => {
    setDeleteId(null);
  };

  // Export CSV
  const handleExport = () => {
    const headers = [
      "Employee ID",
      "Name",
      "Email",
      "Phone",
      "Department",
      "Designation",
      "Joining Date",
      "Status",
    ];

    const rows = employees.map((employee) => [
      employee.id,
      employee.name,
      employee.email,
      employee.phone,
      employee.department,
      employee.designation,
      employee.joiningDate,
      employee.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "employees.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
              <span>People Management</span>
              <span>/</span>
              <span className="font-semibold text-blue-600">Employees</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Employee Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your employees and their information.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <Download size={18} />
              Export
            </button>

            <Link
              href="/people-management/add-employee"
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <UserPlus size={19} />
              Add Employee
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Employees"
            value={employees.length}
            subtitle="Registered employees"
            icon={Users}
            color="blue"
          />

          <StatCard
            title="Active Employees"
            value={activeCount}
            subtitle="Currently working"
            icon={UserCheck}
            color="green"
          />

          <StatCard
            title="Inactive Employees"
            value={inactiveCount}
            subtitle="Not currently active"
            icon={UserX}
            color="red"
          />

          <StatCard
            title="Departments"
            value={
              new Set(
                employees
                  .map((employee) => employee.department)
                  .filter(Boolean),
              ).size
            }
            subtitle="Available departments"
            icon={Building2}
            color="purple"
          />
        </div>

        {/* Employee Directory */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Employee Directory
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View and manage all registered employees.
              </p>
            </div>

            <span className="text-sm font-medium text-blue-600">
              {filteredEmployees.length} Employees
            </span>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2 xl:grid-cols-3">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search name, ID, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm text-black outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-black outline-none focus:border-blue-500"
              >
                {departments.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Departments" : item}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-sm text-black outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>

          {/* Employee Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Employee ID</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Designation</th>
                  <th className="px-5 py-4">Joining Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-600">
                          {employee.photo ? (
                            <img
                              src={employee.photo}
                              alt={employee.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            employee.name?.charAt(0) || "?"
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {employee.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-600">
                      {employee.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.phone}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600">
                        {employee.department}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.designation}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays size={15} />
                        {employee.joiningDate}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          employee.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="View Employee"
                          onClick={() => handleView(employee)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit Employee"
                          onClick={() => handleEdit(employee)}
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete Employee"
                          onClick={() => openDeleteModal(employee.id)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-14 text-center text-sm text-slate-500"
                    >
                      {!storageLoaded
                        ? "Loading employees..."
                        : "No employees found. Try changing your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              Showing {filteredEmployees.length} of {employees.length} employees
            </p>

            <p className="text-xs text-slate-400">Employee Management</p>
          </div>
        </div>

        {/* VIEW / EDIT MODAL */}
        {modalType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
                <h2 className="text-lg font-bold text-slate-800">
                  {modalType === "view" ? "Employee Details" : "Edit Employee"}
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
              {modalType === "view" && selectedEmployee && (
                <div className="space-y-4 p-6">
                  <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                    <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                      {selectedEmployee.photo ? (
                        <img
                          src={selectedEmployee.photo}
                          alt={selectedEmployee.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        selectedEmployee.name?.charAt(0) || "?"
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800">
                        {selectedEmployee.name}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {selectedEmployee.id}
                      </p>
                    </div>
                  </div>

                  <Detail
                    label="Email Address"
                    value={selectedEmployee.email}
                  />

                  <Detail label="Phone Number" value={selectedEmployee.phone} />

                  <Detail
                    label="Department"
                    value={selectedEmployee.department}
                  />

                  <Detail
                    label="Designation"
                    value={selectedEmployee.designation}
                  />

                  <Detail
                    label="Joining Date"
                    value={selectedEmployee.joiningDate}
                  />

                  <div>
                    <p className="text-xs text-slate-500">Status</p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedEmployee.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {selectedEmployee.status}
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
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Email Address
                    </label>

                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          email: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          phone: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Department
                    </label>

                    <select
                      value={formData.department}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          department: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    >
                      {departments
                        .filter((item) => item !== "All")
                        .map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Designation
                    </label>

                    <input
                      required
                      value={formData.designation}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          designation: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Joining Date
                    </label>

                    <input
                      type="date"
                      required
                      value={formData.joiningDate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          joiningDate: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Status
                    </label>

                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value as "Active" | "Inactive",
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-black outline-none focus:border-blue-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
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
        {deleteId !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={30} className="text-red-600" />
              </div>

              <h2 className="mt-5 text-center text-xl font-bold text-slate-800">
                Delete Employee?
              </h2>

              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                Are you sure you want to delete this employee? This action
                cannot be undone.
              </p>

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
      <p className="mt-1 font-semibold text-slate-800">{value || "-"}</p>
    </div>
  );
}

// Statistics Card Component
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  color: "blue" | "green" | "red" | "purple";
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={24} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}
