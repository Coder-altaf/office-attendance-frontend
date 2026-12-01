"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Building2,
  Plus,
  Search,
  Users,
  Eye,
  Edit,
  Trash2,
  X,
} from "lucide-react";

type Department = {
  id: number;
  name: string;
  code: string;
  manager: string;
  employees: number;
  status: "Active" | "Inactive";
};

const initialDepartments: Department[] = [
  {
    id: 1,
    name: "Information Technology",
    code: "IT",
    manager: "Rahul Kumar",
    employees: 12,
    status: "Active",
  },
  {
    id: 2,
    name: "Human Resources",
    code: "HR",
    manager: "Priya Sharma",
    employees: 5,
    status: "Active",
  },
  {
    id: 3,
    name: "Finance",
    code: "FIN",
    manager: "Amit Singh",
    employees: 8,
    status: "Active",
  },
  {
    id: 4,
    name: "Marketing",
    code: "MKT",
    manager: "Neha Gupta",
    employees: 6,
    status: "Active",
  },
  {
    id: 5,
    name: "Sales",
    code: "SAL",
    manager: "Vikas Kumar",
    employees: 10,
    status: "Inactive",
  },
];

export default function DepartmentsPage() {
  const [departments, setDepartments] =
    useState<Department[]>(initialDepartments);

  const [search, setSearch] = useState("");

  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [modalType, setModalType] = useState<"view" | "edit" | null>(null);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [formData, setFormData] = useState<Department>({
    id: 0,
    name: "",
    code: "",
    manager: "",
    employees: 0,
    status: "Active",
  });

  // Search Department
  const filteredDepartments = departments.filter((department) =>
    `${department.name} ${department.code} ${department.manager}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  // Statistics
  const totalEmployees = departments.reduce(
    (total, department) => total + department.employees,
    0,
  );

  const activeDepartments = departments.filter(
    (department) => department.status === "Active",
  ).length;

  // View Department
  const handleView = (department: Department) => {
    setSelectedDepartment(department);
    setModalType("view");
  };

  // Edit Department
  const handleEdit = (department: Department) => {
    setFormData({ ...department });
    setModalType("edit");
  };

  // Update Department
  const handleUpdate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setDepartments((prev) =>
      prev.map((department) =>
        department.id === formData.id ? formData : department,
      ),
    );

    setModalType(null);

    alert("Department updated successfully!");
  };

  // Open Delete Confirmation
  const openDeleteModal = (id: number) => {
    setModalType(null);
    setSelectedDepartment(null);
    setDeleteId(id);
  };

  // Confirm Delete
  const handleDelete = () => {
    if (deleteId === null) return;

    setDepartments((prev) =>
      prev.filter((department) => department.id !== deleteId),
    );

    setDeleteId(null);
  };

  // Close View/Edit Modal
  const closeModal = () => {
    setModalType(null);
    setSelectedDepartment(null);
  };

  // Close Delete Modal
  const closeDeleteModal = () => {
    setDeleteId(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Departments</h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your organization's departments.
            </p>
          </div>

          <Link
            href="/people-management/departments/add"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Department
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Departments</p>
              <Building2 className="text-blue-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {departments.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Employees</p>
              <Users className="text-purple-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {totalEmployees}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Active Departments</p>

            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {activeDepartments}
            </h2>
          </div>
        </div>

        {/* Department Directory */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-800">Department Directory</h2>

            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments..."
                className="w-full rounded-xl border border-slate-400 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 text-black"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Code</th>
                  <th className="px-6 py-4">Manager</th>
                  <th className="px-6 py-4">Employees</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDepartments.map((department) => (
                  <tr
                    key={department.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                          <Building2 size={19} />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {department.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {department.code}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {department.manager}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {department.employees}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          department.status === "Active"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {department.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* View */}
                        <button
                          type="button"
                          title="View Department"
                          onClick={() => handleView(department)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          title="Edit Department"
                          onClick={() => handleEdit(department)}
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        >
                          <Edit size={18} />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete Department"
                          onClick={() => openDeleteModal(department.id)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredDepartments.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-sm text-slate-500"
                    >
                      No departments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* VIEW / EDIT MODAL */}
        {modalType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <h2 className="text-lg font-bold text-slate-800">
                  {modalType === "view"
                    ? "Department Details"
                    : "Edit Department"}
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
              {modalType === "view" && selectedDepartment && (
                <div className="space-y-4 p-6">
                  <div>
                    <p className="text-xs text-slate-500">Department Name</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedDepartment.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Department Code</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedDepartment.code}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Department Manager</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedDepartment.manager}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Total Employees</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {selectedDepartment.employees}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Status</p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedDepartment.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {selectedDepartment.status}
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
                      Department Name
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
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Department Code
                    </label>

                    <input
                      required
                      value={formData.code}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          code: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Manager Name
                    </label>

                    <input
                      required
                      value={formData.manager}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          manager: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Total Employees
                    </label>

                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.employees}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          employees: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
        {/* Important: This modal is outside View/Edit Modal */}

        {deleteId !== null && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
              {/* Delete Icon */}
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <Trash2 size={30} className="text-red-600" />
              </div>

              {/* Title */}
              <h2 className="mt-5 text-center text-xl font-bold text-slate-800">
                Delete Department?
              </h2>

              {/* Description */}
              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                Are you sure you want to delete this department? This action
                cannot be undone.
              </p>

              {/* Buttons */}
              <div className="mt-7 flex gap-3">
                {/* Cancel */}
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  className="w-1/2 rounded-xl border border-slate-200 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                {/* Confirm Delete */}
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
