"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, Save, User, Briefcase, MapPin } from "lucide-react";

import DashboardLayout from "../../../../components/layout/DashboardLayout";

// Main Page with Suspense Boundary
export default function EditEmployeePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading employee details...
              </p>
            </div>
          </div>
        }
      >
        <EditEmployeeContent />
      </Suspense>
    </DashboardLayout>
  );
}

// Employee Content Component
function EditEmployeeContent() {
  const params = useParams<{ id: string }>();

  const employeeId = params.id;

  return <EditEmployeeForm key={employeeId} employeeId={employeeId} />;
}

// Employee Edit Form
function EditEmployeeForm({ employeeId }: { employeeId: string }) {
  // Demo employee data
  const [formData, setFormData] = useState({
    firstName: employeeId === "EMP002" ? "Priya" : "Rahul",

    lastName: employeeId === "EMP002" ? "Sharma" : "Kumar",

    email: employeeId === "EMP002" ? "priya@example.com" : "rahul@example.com",

    phone: "9876543210",

    department: employeeId === "EMP002" ? "HR" : "IT",

    designation:
      employeeId === "EMP002" ? "HR Executive" : "Frontend Developer",

    joiningDate: "2025-01-15",

    employmentType: "Full Time",

    status: "Active",

    address: "Dhanbad, Jharkhand",
  });

  const [saved, setSaved] = useState(false);

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaved(true);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/people-management/employees/${employeeId}`}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Employee Profile
          </Link>

          <h1 className="text-2xl font-bold text-slate-800">Edit Employee</h1>

          <p className="mt-1 text-sm text-slate-500">
            Update employee information and professional details.
          </p>
        </div>

        <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
          {employeeId}
        </span>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          Employee details updated successfully in this demo.
        </div>
      )}

      {/* Employee Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <User size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Personal Information</h2>

              <p className="text-xs text-slate-500">Basic employee details</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* First Name */}
            <div>
              <label className={labelClass}>First Name</label>

              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            {/* Last Name */}
            <div>
              <label className={labelClass}>Last Name</label>

              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            {/* Email Address */}
            <div>
              <label className={labelClass}>Email Address</label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className={labelClass}>Phone Number</label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Professional Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Briefcase size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Professional Information
              </h2>

              <p className="text-xs text-slate-500">
                Department and job details
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Department */}
            <div>
              <label className={labelClass}>Department</label>

              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="IT">IT</option>

                <option value="HR">HR</option>

                <option value="Finance">Finance</option>

                <option value="Marketing">Marketing</option>

                <option value="Sales">Sales</option>
              </select>
            </div>

            {/* Designation */}
            <div>
              <label className={labelClass}>Designation</label>

              <input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            {/* Joining Date */}
            <div>
              <label className={labelClass}>Joining Date</label>

              <input
                type="date"
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* Employment Type */}
            <div>
              <label className={labelClass}>Employment Type</label>

              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Full Time">Full Time</option>

                <option value="Part Time">Part Time</option>

                <option value="Contract">Contract</option>

                <option value="Intern">Intern</option>
              </select>
            </div>

            {/* Employee Status */}
            <div>
              <label className={labelClass}>Employee Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Active">Active</option>

                <option value="Inactive">Inactive</option>

                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>
        </section>

        {/* Address Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <MapPin size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Address Information</h2>

              <p className="text-xs text-slate-500">
                Employee residential address
              </p>
            </div>
          </div>

          <label className={labelClass}>Full Address</label>

          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={3}
            className={inputClass}
          />
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-end gap-3">
          {/* Cancel Button */}
          <Link
            href={`/people-management/employees/${employeeId}`}
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>

          {/* Save Button */}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
