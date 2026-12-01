
"use client";

import { useState } from "react";
import Link from "next/link";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  FileText,
  Save,
} from "lucide-react";

export default function AddDesignationPage() {
  const [formData, setFormData] = useState({
    title: "",
    code: "",
    department: "",
    level: "Junior",
    description: "",
    status: "Active",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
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
            href="/people-management/designations"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Designations
          </Link>

          <h1 className="text-2xl font-bold text-slate-800">
            Add New Designation
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create a new job position in your organization.
          </p>
        </div>

        {submitted && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            Designation form submitted successfully in demo mode.
            Database integration is pending.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Designation Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Briefcase size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  Designation Information
                </h2>
                <p className="text-xs text-slate-500">
                  Enter job position details
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Designation Title *</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Developer"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Designation Code *</label>
                <input
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="e.g. FE-001"
                  required
                  maxLength={15}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Department *</label>
                <div className="relative">
                  <Building2
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                    className={`${inputClass} pl-10`}
                  >
                    <option value="">Select Department</option>
                    <option value="IT">Information Technology</option>
                    <option value="HR">Human Resources</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Job Level *</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Intern">Intern</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Manager">Manager</option>
                  <option value="Director">Director</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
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
                  Job Description
                </h2>
                <p className="text-xs text-slate-500">
                  Describe the responsibilities of this position
                </p>
              </div>
            </div>

            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              placeholder="Enter job responsibilities and requirements..."
              className={inputClass}
            />
          </section>

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-3">
            <Link
              href="/people-management/designations"
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              <Save size={17} />
              Create Designation
            </button>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}
