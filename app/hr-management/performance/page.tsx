"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
  Eye,
  Star,
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
} from "lucide-react";

type Employee = {
  id?: string;
  employeeId?: string;
  name?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  department?: string;
  designation?: string;
};

type PerformanceReview = {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  reviewPeriod: string;
  reviewDate: string;
  rating: number;
  goals: string;
  achievements: string;
  strengths: string;
  improvements: string;
  feedback: string;
  status: "Draft" | "Completed";
  createdAt: string;
};

const STORAGE_KEY = "performanceReviews";

const getName = (employee: Employee) =>
  employee.name ||
  [employee.firstName, employee.middleName, employee.lastName]
    .filter(Boolean)
    .join(" ") ||
  "Unnamed Employee";

const emptyForm = {
  employeeId: "",
  reviewPeriod: "",
  reviewDate: new Date().toISOString().slice(0, 10),
  rating: "3",
  goals: "",
  achievements: "",
  strengths: "",
  improvements: "",
  feedback: "",
  status: "Draft" as "Draft" | "Completed",
};

export default function PerformancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingReview, setEditingReview] = useState<PerformanceReview | null>(
    null,
  );
  const [viewReview, setViewReview] = useState<PerformanceReview | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const savedEmployees = localStorage.getItem("employees");
      const savedReviews = localStorage.getItem(STORAGE_KEY);

      if (savedEmployees) {
        setEmployees(JSON.parse(savedEmployees));
      }

      if (savedReviews) {
        setReviews(JSON.parse(savedReviews));
      }
    } catch {
      setMessage("Unable to load performance records.");
    }
  }, []);

  const saveReviews = (updated: PerformanceReview[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setReviews(updated);
      return true;
    } catch {
      setMessage("Unable to save performance records.");
      return false;
    }
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        `${review.employeeName} ${review.employeeId} ${review.department}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || review.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, statusFilter]);

  const completedCount = reviews.filter(
    (review) => review.status === "Completed",
  ).length;

  const draftCount = reviews.filter(
    (review) => review.status === "Draft",
  ).length;

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const openAddModal = () => {
    setEditingReview(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (review: PerformanceReview) => {
    setEditingReview(review);

    setForm({
      employeeId: review.employeeId,
      reviewPeriod: review.reviewPeriod,
      reviewDate: review.reviewDate,
      rating: String(review.rating),
      goals: review.goals,
      achievements: review.achievements,
      strengths: review.strengths,
      improvements: review.improvements,
      feedback: review.feedback,
      status: review.status,
    });

    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.employeeId || !form.reviewPeriod || !form.feedback.trim()) {
      setMessage("Please fill all required fields.");
      return;
    }

    const employee = employees.find(
      (item) => String(item.employeeId || item.id) === form.employeeId,
    );

    if (!employee) {
      setMessage("Selected employee was not found.");
      return;
    }

    const rating = Number(form.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setMessage("Rating must be between 1 and 5.");
      return;
    }

    const employeeId = String(employee.employeeId || employee.id);

    const duplicate = reviews.some(
      (review) =>
        review.employeeId === employeeId &&
        review.reviewPeriod === form.reviewPeriod &&
        review.id !== editingReview?.id,
    );

    if (duplicate) {
      setMessage("A review already exists for this employee and period.");
      return;
    }

    const review: PerformanceReview = {
      id: editingReview?.id || `PERF-${Date.now()}`,
      employeeId,
      employeeName: getName(employee),
      department: employee.department || "Not Assigned",
      designation: employee.designation || "Not Assigned",
      reviewPeriod: form.reviewPeriod,
      reviewDate: form.reviewDate,
      rating,
      goals: form.goals,
      achievements: form.achievements,
      strengths: form.strengths,
      improvements: form.improvements,
      feedback: form.feedback,
      status: form.status,
      createdAt: editingReview?.createdAt || new Date().toISOString(),
    };

    const updated = editingReview
      ? reviews.map((item) => (item.id === editingReview.id ? review : item))
      : [review, ...reviews];

    if (saveReviews(updated)) {
      setShowModal(false);
      setEditingReview(null);
      setForm(emptyForm);
      setMessage(
        editingReview
          ? "Performance review updated successfully."
          : "Performance review added successfully.",
      );
    }
  };

  const deleteReview = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this performance review?",
    );

    if (!confirmed) return;

    const updated = reviews.filter((review) => review.id !== id);

    if (saveReviews(updated)) {
      setMessage("Performance review deleted successfully.");
    }
  };

  const completeReview = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to complete this review?",
    );

    if (!confirmed) return;

    const updated = reviews.map((review) =>
      review.id === id ? { ...review, status: "Completed" as const } : review,
    );

    if (saveReviews(updated)) {
      setMessage("Review marked as completed.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Performance Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Evaluate employee performance and manage reviews.
            </p>
          </div>

          <button
            onClick={openAddModal}
            disabled={employees.length === 0}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Performance Review
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {message}
            <button onClick={() => setMessage("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Employees"
            value={String(employees.length)}
            icon={<Users size={22} />}
            color="blue"
          />

          <StatCard
            title="Total Reviews"
            value={String(reviews.length)}
            icon={<TrendingUp size={22} />}
            color="purple"
          />

          <StatCard
            title="Completed Reviews"
            value={String(completedCount)}
            icon={<CheckCircle size={22} />}
            color="green"
          />

          <StatCard
            title="Average Rating"
            value={`${averageRating} / 5`}
            icon={<Star size={22} />}
            color="orange"
          />
        </div>

        {/* Review Summary */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-50 p-3 text-yellow-600">
                <Clock size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Draft Reviews</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {draftCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-3 text-green-600">
                <CheckCircle size={22} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed Reviews</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {completedCount}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b p-4 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-gray-800">
                Employee Performance Records
              </h2>
              <p className="text-xs text-gray-500">
                Review, edit and manage employee performance.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-60"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Review Period</th>
                  <th className="px-5 py-4">Rating</th>
                  <th className="px-5 py-4">Review Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {review.employeeName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {review.employeeId}
                      </p>
                    </td>

                    <td className="px-5 py-4">{review.department}</td>

                    <td className="px-5 py-4">{review.reviewPeriod}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <Star
                          size={15}
                          className="fill-yellow-400 text-yellow-400"
                        />
                        <b>{review.rating}/5</b>
                      </div>
                    </td>

                    <td className="px-5 py-4">{review.reviewDate}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          review.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {review.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View"
                          onClick={() => setViewReview(review)}
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(review)}
                          className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil size={16} />
                        </button>

                        {review.status === "Draft" && (
                          <button
                            title="Complete Review"
                            onClick={() => completeReview(review.id)}
                            className="rounded-lg border border-green-200 p-2 text-green-600 hover:bg-green-50"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        <button
                          title="Delete"
                          onClick={() => deleteReview(review.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredReviews.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <TrendingUp
                        size={36}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="font-semibold text-gray-700">
                        No performance reviews found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Click Add Performance Review to create a review.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {editingReview
                      ? "Edit Performance Review"
                      : "Add Performance Review"}
                  </h2>
                  <p className="text-xs text-gray-500">
                    Enter employee evaluation details.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Select Employee *">
                    <select
                      required
                      value={form.employeeId}
                      onChange={(e) =>
                        setForm({ ...form, employeeId: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="">Select Employee</option>
                      {employees.map((employee) => {
                        const id = String(
                          employee.employeeId || employee.id || "",
                        );
                        return (
                          <option key={id} value={id}>
                            {getName(employee)} ({id})
                          </option>
                        );
                      })}
                    </select>
                  </FormField>

                  <FormField label="Review Period *">
                    <select
                      required
                      value={form.reviewPeriod}
                      onChange={(e) =>
                        setForm({ ...form, reviewPeriod: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="">Select Period</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Half-Yearly">Half-Yearly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  </FormField>

                  <FormField label="Review Date *">
                    <input
                      type="date"
                      required
                      value={form.reviewDate}
                      onChange={(e) =>
                        setForm({ ...form, reviewDate: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>

                  <FormField label="Performance Rating *">
                    <select
                      value={form.rating}
                      onChange={(e) =>
                        setForm({ ...form, rating: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="1">1 - Poor</option>
                      <option value="2">2 - Below Expectations</option>
                      <option value="3">3 - Meets Expectations</option>
                      <option value="4">4 - Very Good</option>
                      <option value="5">5 - Excellent</option>
                    </select>
                  </FormField>
                </div>

                <FormField label="Goals / Targets">
                  <textarea
                    rows={2}
                    value={form.goals}
                    onChange={(e) =>
                      setForm({ ...form, goals: e.target.value })
                    }
                    placeholder="Enter employee goals and targets..."
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  />
                </FormField>

                <FormField label="Achievements">
                  <textarea
                    rows={2}
                    value={form.achievements}
                    onChange={(e) =>
                      setForm({ ...form, achievements: e.target.value })
                    }
                    placeholder="Enter employee achievements..."
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  />
                </FormField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Strengths">
                    <textarea
                      rows={3}
                      value={form.strengths}
                      onChange={(e) =>
                        setForm({ ...form, strengths: e.target.value })
                      }
                      placeholder="Employee strengths..."
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>

                  <FormField label="Areas to Improve">
                    <textarea
                      rows={3}
                      value={form.improvements}
                      onChange={(e) =>
                        setForm({ ...form, improvements: e.target.value })
                      }
                      placeholder="Areas requiring improvement..."
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>
                </div>

                <FormField label="Manager Feedback *">
                  <textarea
                    required
                    rows={3}
                    value={form.feedback}
                    onChange={(e) =>
                      setForm({ ...form, feedback: e.target.value })
                    }
                    placeholder="Write performance feedback..."
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  />
                </FormField>

                <FormField label="Review Status">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "Draft" | "Completed",
                      })
                    }
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Completed">Completed</option>
                  </select>
                </FormField>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {editingReview ? "Update Review" : "Save Review"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Performance Details
                  </h2>
                  <p className="text-xs text-gray-500">
                    {viewReview.employeeName} · {viewReview.employeeId}
                  </p>
                </div>

                <button
                  onClick={() => setViewReview(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4">
                  <Detail label="Department" value={viewReview.department} />
                  <Detail label="Designation" value={viewReview.designation} />
                  <Detail
                    label="Review Period"
                    value={viewReview.reviewPeriod}
                  />
                  <Detail label="Review Date" value={viewReview.reviewDate} />
                </div>

                <div className="rounded-lg border p-4">
                  <p className="mb-2 text-gray-500">Performance Rating</p>
                  <div className="flex items-center gap-2">
                    <Star
                      className="fill-yellow-400 text-yellow-400"
                      size={22}
                    />
                    <b className="text-xl">{viewReview.rating}/5</b>
                  </div>
                </div>

                <Detail
                  label="Goals / Targets"
                  value={viewReview.goals || "Not provided"}
                />
                <Detail
                  label="Achievements"
                  value={viewReview.achievements || "Not provided"}
                />
                <Detail
                  label="Strengths"
                  value={viewReview.strengths || "Not provided"}
                />
                <Detail
                  label="Areas to Improve"
                  value={viewReview.improvements || "Not provided"}
                />

                <div className="rounded-lg border p-4">
                  <p className="mb-2 font-semibold text-gray-800">
                    Manager Feedback
                  </p>
                  <p className="whitespace-pre-wrap text-gray-600">
                    {viewReview.feedback}
                  </p>
                </div>

                <Detail label="Status" value={viewReview.status} />
              </div>

              <button
                onClick={() => setViewReview(null)}
                className="mt-5 w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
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
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-3 ${styles[color]}`}>{icon}</div>
      </div>
      <h2 className="mt-3 text-2xl font-bold text-gray-900">{value}</h2>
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
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-2 sm:flex-row sm:justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800 sm:text-right">{value}</span>
    </div>
  );
}
