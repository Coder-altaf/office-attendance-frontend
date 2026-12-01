"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Briefcase,
  Plus,
  Search,
  Users,
  Eye,
  Edit,
  Trash2,
  X,
} from "lucide-react";

type Designation = {
  id: number;
  title: string;
  department: string;
  level: string;
  employees: number;
  status: "Active" | "Inactive";
};

const initialDesignations: Designation[] = [
  {
    id: 1,
    title: "Frontend Developer",
    department: "IT",
    level: "Junior",
    employees: 4,
    status: "Active",
  },
  {
    id: 2,
    title: "Backend Developer",
    department: "IT",
    level: "Senior",
    employees: 3,
    status: "Active",
  },
  {
    id: 3,
    title: "HR Executive",
    department: "HR",
    level: "Junior",
    employees: 2,
    status: "Active",
  },
  {
    id: 4,
    title: "Accountant",
    department: "Finance",
    level: "Mid Level",
    employees: 3,
    status: "Active",
  },
  {
    id: 5,
    title: "Sales Manager",
    department: "Sales",
    level: "Manager",
    employees: 2,
    status: "Inactive",
  },
];

const departmentOptions = ["IT", "HR", "Finance", "Sales", "Marketing"];

const levelOptions = ["Junior", "Mid Level", "Senior", "Manager", "Director"];

export default function DesignationsPage() {
  const [designations, setDesignations] =
    useState<Designation[]>(initialDesignations);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal States
  const [modalType, setModalType] = useState<"view" | "edit" | null>(null);

  const [selectedDesignation, setSelectedDesignation] =
    useState<Designation | null>(null);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Edit Form State
  const [formData, setFormData] = useState<Designation>({
    id: 0,
    title: "",
    department: "IT",
    level: "Junior",
    employees: 0,
    status: "Active",
  });

  // Search and Filters
  const filteredDesignations = useMemo(() => {
    return designations.filter((item) => {
      const matchesSearch = `${item.title} ${item.department} ${item.level}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesDepartment =
        departmentFilter === "All" || item.department === departmentFilter;

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [designations, search, departmentFilter, statusFilter]);

  // Statistics
  const totalEmployees = designations.reduce(
    (total, item) => total + item.employees,
    0,
  );

  const activeCount = designations.filter(
    (item) => item.status === "Active",
  ).length;

  // View Designation
  const handleView = (item: Designation) => {
    setSelectedDesignation(item);
    setModalType("view");
  };

  // Edit Designation
  const handleEdit = (item: Designation) => {
    setFormData({ ...item });
    setModalType("edit");
  };

  // Update Designation
  const handleUpdate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setDesignations((previous) =>
      previous.map((item) => (item.id === formData.id ? formData : item)),
    );

    setModalType(null);
    setSelectedDesignation(null);

    alert("Designation updated successfully!");
  };

  // Open Delete Popup
  const openDeleteModal = (id: number) => {
    setModalType(null);
    setSelectedDesignation(null);
    setDeleteId(id);
  };

  // Confirm Delete
  const handleDelete = () => {
    if (deleteId === null) return;

    setDesignations((previous) =>
      previous.filter((item) => item.id !== deleteId),
    );

    setDeleteId(null);
  };

  // Close View/Edit Modal
  const closeModal = () => {
    setModalType(null);
    setSelectedDesignation(null);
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
            <h1 className="text-2xl font-bold text-slate-800">
              Designation Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage job titles and employee positions.
            </p>
          </div>

          <Link
            href="/people-management/designations/add"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Designation
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Designations</p>
              <Briefcase className="text-blue-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {designations.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Assigned Employees</p>
              <Users className="text-purple-600" />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {totalEmployees}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Active Designations</p>

            <h2 className="mt-3 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>
        </div>

        {/* Designation Directory */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Table Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-800">Designation Directory</h2>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search designation..."
                className="w-full rounded-xl border border-slate-400 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 text-black"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-xl border border-slate-400 px-4 py-2.5 text-sm outline-none focus:border-blue-500 text-black"
            >
              <option value="All">All Departments</option>

              {departmentOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-400 px-4 py-2.5 text-sm outline-none focus:border-blue-500 text-black"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Designation</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Level</th>
                  <th className="px-6 py-4">Employees</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDesignations.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                          <Briefcase size={19} />
                        </div>

                        <span className="font-semibold text-slate-800">
                          {item.title}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.department}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.level}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {item.employees}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Active"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* View */}
                        <button
                          type="button"
                          title="View Designation"
                          onClick={() => handleView(item)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          title="Edit Designation"
                          onClick={() => handleEdit(item)}
                          className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        >
                          <Edit size={17} />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete Designation"
                          onClick={() => openDeleteModal(item.id)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredDesignations.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-sm text-slate-500"
                    >
                      No designations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredDesignations.length} of {designations.length}{" "}
            designations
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
                    ? "Designation Details"
                    : "Edit Designation"}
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
              {modalType === "view" && selectedDesignation && (
                <div className="space-y-5 p-6">
                  <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                      <Briefcase size={25} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800">
                        {selectedDesignation.title}
                      </h3>
                      <p className="text-sm text-slate-500">
                        Designation ID: {selectedDesignation.id}
                      </p>
                    </div>
                  </div>

                  <Detail
                    label="Designation Name"
                    value={selectedDesignation.title}
                  />

                  <Detail
                    label="Department"
                    value={selectedDesignation.department}
                  />

                  <Detail
                    label="Designation Level"
                    value={selectedDesignation.level}
                  />

                  <Detail
                    label="Assigned Employees"
                    value={String(selectedDesignation.employees)}
                  />

                  <div>
                    <p className="text-xs text-slate-500">Status</p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedDesignation.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {selectedDesignation.status}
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
                      Designation Name
                    </label>

                    <input
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          title: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {departmentOptions.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Designation Level
                    </label>

                    <select
                      value={formData.level}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          level: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {levelOptions.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Assigned Employees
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
                Delete Designation?
              </h2>

              {/* Description */}
              <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                Are you sure you want to delete this designation? This action
                cannot be undone.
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
