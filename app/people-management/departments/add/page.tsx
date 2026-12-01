"use client";

import { useState } from "react";
import Link from "next/link";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import { ArrowLeft, Building2, Save, Users, FileText } from "lucide-react";

export default function AddDepartmentPage() {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    manager: "",
    description: "",
    status: "Active",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/people-management/departments"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Departments
          </Link>

          <h1 className="text-2xl font-bold text-slate-800">
            Add New Department
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and configure a new department in your organization.
          </p>
        </div>

        {submitted && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            Department form submitted successfully in demo mode. Database
            integration is pending.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Department Details */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Building2 size={21} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">
                  Department Information
                </h2>
                <p className="text-xs text-slate-500">
                  Enter basic department details
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Department Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Information Technology"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Department Code *</label>
                <input
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="e.g. IT"
                  required
                  maxLength={10}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Department Manager</label>
                <div className="relative">
                  <Users
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="manager"
                    value={formData.manager}
                    onChange={handleChange}
                    placeholder="Enter manager name"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Department Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <FileText size={21} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">
                  Department Description
                </h2>
                <p className="text-xs text-slate-500">
                  Describe the department's responsibilities
                </p>
              </div>
            </div>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Write department description..."
              className={inputClass}
            />
          </section>

          {/* Buttons */}
          <div className="flex flex-wrap justify-end gap-3">
            <Link
              href="/people-management/departments"
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              <Save size={17} />
              Create Department
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
