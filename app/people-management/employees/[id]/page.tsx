"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";

import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Briefcase,
  Building2,
  FileText,
  User,
  Clock,
  CheckCircle,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

// ================= EMPLOYEE DATA =================

const employeeData = {
  EMP001: {
    name: "Rahul Kumar",
    email: "rahul@company.com",
    phone: "9876543210",
    department: "IT",
    designation: "Software Developer",
    joiningDate: "15 January 2025",
    status: "Active",
    employeeType: "Full-time",
    manager: "Amit Sharma",
    location: "Ranchi, Jharkhand",
    gender: "Male",
    dob: "12 March 2000",
    bloodGroup: "B+",
    address: "Ranchi, Jharkhand, India",
    basicSalary: "₹30,000",
    hra: "₹10,000",
    allowances: "₹5,000",
  },
  EMP002: {
    name: "Priya Sharma",
    email: "priya@company.com",
    phone: "9876543211",
    department: "HR",
    designation: "HR Manager",
    joiningDate: "10 February 2025",
    status: "Active",
    employeeType: "Full-time",
    manager: "Admin",
    location: "Ranchi, Jharkhand",
    gender: "Female",
    dob: "18 July 1998",
    bloodGroup: "A+",
    address: "Ranchi, Jharkhand, India",
    basicSalary: "₹35,000",
    hra: "₹12,000",
    allowances: "₹5,000",
  },
};

// ================= PROFILE TABS =================

const tabs = [
  "Overview",
  "Personal Details",
  "Professional Details",
  "Salary Details",
  "Documents",
  "Attendance",
  "Leave History",
];

// ================= LOADING COMPONENT =================

function EmployeeProfileLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <Loader2 size={36} className="animate-spin text-blue-600" />

      <p className="text-sm font-medium text-slate-500">
        Loading employee profile...
      </p>
    </div>
  );
}

// ================= EMPLOYEE PROFILE CONTENT =================

function EmployeeProfileContent() {
  const params = useParams<{ id: string }>();

  const employeeId = params?.id?.toUpperCase() ?? "";

  const [activeTab, setActiveTab] = useState("Overview");

  const employee = employeeData[employeeId as keyof typeof employeeData];

  // ================= EMPLOYEE NOT FOUND =================

  if (!employee) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <User className="mx-auto text-slate-400" size={40} />

        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Employee Not Found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          No employee record exists for ID {employeeId}.
        </p>

        <Link
          href="/people-management/employees"
          className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Employees
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* ================= BREADCRUMB ================= */}

      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link
          href="/people-management/employees"
          className="hover:text-blue-600"
        >
          People Management
        </Link>

        <span>/</span>

        <Link
          href="/people-management/employees"
          className="hover:text-blue-600"
        >
          Employees
        </Link>

        <span>/</span>

        <span className="font-semibold text-blue-600">Employee Profile</span>
      </div>

      {/* ================= BACK BUTTON ================= */}

      <Link
        href="/people-management/employees"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Employees
      </Link>

      {/* ================= PROFILE HEADER ================= */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 sm:h-36" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              {/* Employee Avatar */}

              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-600 shadow-sm sm:h-28 sm:w-28">
                {employee.name.charAt(0)}
              </div>

              {/* Employee Information */}

              <div className="pb-1">
                <h1 className="text-2xl font-bold text-slate-900">
                  {employee.name}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  {employee.designation}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {employeeId}
                  </span>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {employee.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit Employee */}

            <Link
              href={`/people-management/employees/${employeeId}/edit`}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700"
            >
              <Pencil size={17} />
              Edit Employee
            </Link>
          </div>

          {/* ================= CONTACT DETAILS ================= */}

          <div className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <ContactItem icon={Mail} label="Email" value={employee.email} />

            <ContactItem icon={Phone} label="Phone" value={employee.phone} />

            <ContactItem
              icon={Building2}
              label="Department"
              value={employee.department}
            />

            <ContactItem
              icon={MapPin}
              label="Location"
              value={employee.location}
            />
          </div>
        </div>
      </div>

      {/* ================= PROFILE STATISTICS ================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Employment Type"
          value={employee.employeeType}
          icon={Briefcase}
        />

        <SummaryCard
          title="Joining Date"
          value={employee.joiningDate}
          icon={CalendarDays}
        />

        <SummaryCard
          title="Reporting Manager"
          value={employee.manager}
          icon={User}
        />
      </div>

      {/* ================= PROFILE TABS ================= */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-4 pt-3 [scrollbar-width:thin]">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-7">
          {/* ================= OVERVIEW ================= */}

          {activeTab === "Overview" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">
                Employee Overview
              </h2>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <InfoItem label="Full Name" value={employee.name} />

                <InfoItem label="Employee ID" value={employeeId} />

                <InfoItem label="Email Address" value={employee.email} />

                <InfoItem label="Mobile Number" value={employee.phone} />

                <InfoItem label="Department" value={employee.department} />

                <InfoItem label="Designation" value={employee.designation} />

                <InfoItem
                  label="Employment Type"
                  value={employee.employeeType}
                />

                <InfoItem label="Joining Date" value={employee.joiningDate} />
              </div>
            </div>
          )}

          {/* ================= PERSONAL DETAILS ================= */}

          {activeTab === "Personal Details" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <InfoItem label="Full Name" value={employee.name} />

                <InfoItem label="Gender" value={employee.gender} />

                <InfoItem label="Date of Birth" value={employee.dob} />

                <InfoItem label="Blood Group" value={employee.bloodGroup} />

                <InfoItem label="Email" value={employee.email} />

                <InfoItem label="Phone" value={employee.phone} />

                <InfoItem label="Address" value={employee.address} />

                <InfoItem label="Location" value={employee.location} />
              </div>
            </div>
          )}

          {/* ================= PROFESSIONAL DETAILS ================= */}

          {activeTab === "Professional Details" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900">
                Professional Information
              </h2>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <InfoItem label="Employee ID" value={employeeId} />

                <InfoItem label="Department" value={employee.department} />

                <InfoItem label="Designation" value={employee.designation} />

                <InfoItem label="Reporting Manager" value={employee.manager} />

                <InfoItem label="Joining Date" value={employee.joiningDate} />

                <InfoItem
                  label="Employment Type"
                  value={employee.employeeType}
                />

                <InfoItem label="Work Location" value={employee.location} />

                <InfoItem label="Status" value={employee.status} />
              </div>
            </div>
          )}

          {/* ================= SALARY DETAILS ================= */}

          {activeTab === "Salary Details" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Salary Information
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Restricted financial information.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <SalaryCard label="Basic Salary" value={employee.basicSalary} />

                <SalaryCard label="HRA" value={employee.hra} />

                <SalaryCard label="Allowances" value={employee.allowances} />
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                <ShieldCheck size={19} className="shrink-0" />
                Salary information should only be accessible to authorized
                HR/Admin users.
              </div>
            </div>
          )}

          {/* ================= DOCUMENTS ================= */}

          {activeTab === "Documents" && (
            <EmptyState
              icon={FileText}
              title="Employee Documents"
              description="Uploaded resumes, identity documents and certificates will appear here."
            />
          )}

          {/* ================= ATTENDANCE ================= */}

          {activeTab === "Attendance" && (
            <EmptyState
              icon={Clock}
              title="Attendance History"
              description="Employee check-in, check-out, late arrival and working hours will appear here."
            />
          )}

          {/* ================= LEAVE HISTORY ================= */}

          {activeTab === "Leave History" && (
            <EmptyState
              icon={CheckCircle}
              title="Leave History"
              description="Employee leave applications and approval history will appear here."
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ================= CONTACT ITEM =================

function ContactItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>

        <p className="truncate text-sm font-semibold text-slate-700">{value}</p>
      </div>
    </div>
  );
}

// ================= INFO ITEM =================

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>

      <p className="mt-2 break-words text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

// ================= SUMMARY CARD =================

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        <Icon size={22} />
      </div>

      <div>
        <p className="text-xs text-slate-500">{title}</p>

        <p className="mt-1 text-sm font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

// ================= SALARY CARD =================

function SalaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

// ================= EMPTY STATE =================

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="rounded-2xl bg-blue-50 p-5 text-blue-600">
        <Icon size={30} />
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>

      <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}

// ================= MAIN PAGE WITH SUSPENSE =================

export default function EmployeeProfilePage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<EmployeeProfileLoading />}>
        <EmployeeProfileContent />
      </Suspense>
    </DashboardLayout>
  );
}
