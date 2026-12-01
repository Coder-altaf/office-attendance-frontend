"use client";

import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Building2,
  Users,
  UserRound,
  BriefcaseBusiness,
  ChevronDown,
} from "lucide-react";

const departments = [
  {
    name: "Human Resources",
    manager: "Priya Sharma",
    role: "HR Manager",
    employees: [
      { name: "Anjali Kumari", role: "HR Executive" },
      { name: "Rahul Verma", role: "Recruiter" },
    ],
  },
  {
    name: "Information Technology",
    manager: "Rahul Kumar",
    role: "IT Manager",
    employees: [
      { name: "Amit Singh", role: "Frontend Developer" },
      { name: "Neha Gupta", role: "Backend Developer" },
      { name: "Vikas Kumar", role: "UI/UX Designer" },
    ],
  },
  {
    name: "Finance",
    manager: "Amit Sharma",
    role: "Finance Manager",
    employees: [{ name: "Pooja Singh", role: "Accountant" }],
  },
];

function EmployeeCard({
  name,
  role,
  type,
}: {
  name: string;
  role: string;
  type: "admin" | "manager" | "employee";
}) {
  const styles = {
    admin: "bg-blue-600 text-white",
    manager: "bg-purple-600 text-white",
    employee: "bg-white text-slate-800 border border-slate-200",
  };

  return (
    <div
      className={`w-full max-w-[260px] rounded-2xl p-4 shadow-sm ${styles[type]}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
            type === "employee"
              ? "bg-blue-50 text-blue-600"
              : "bg-white/20 text-white"
          }`}
        >
          {type === "admin" ? (
            <Building2 size={21} />
          ) : type === "manager" ? (
            <BriefcaseBusiness size={21} />
          ) : (
            <UserRound size={21} />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold">{name}</h3>
          <p
            className={`mt-1 text-xs ${
              type === "employee" ? "text-slate-500" : "text-white/80"
            }`}
          >
            {role}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OrganizationPage() {
  return (
    <DashboardLayout>
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Organization Chart
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View your company's hierarchy and reporting structure.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            <Users size={18} />
            Organization Structure
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Departments</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {departments.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Managers</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {departments.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Team Members</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {departments.reduce(
                (total, department) => total + department.employees.length,
                0,
              )}
            </h2>
          </div>
        </div>

        {/* Organization Hierarchy */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="mx-auto flex min-w-[800px] flex-col items-center">
            {/* Admin */}
            <EmployeeCard
              name="Admin"
              role="Chief Administrator"
              type="admin"
            />

            <div className="h-10 w-px bg-slate-300" />

            <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
              <ChevronDown size={15} />
              Reports to Admin
            </div>

            <div className="h-8 w-px bg-slate-300" />

            {/* Department managers */}
            <div className="relative flex w-full justify-around gap-6 border-t border-slate-300 pt-8">
              {departments.map((department) => (
                <div
                  key={department.name}
                  className="relative flex min-w-[240px] flex-col items-center"
                >
                  <div className="absolute -top-8 h-8 w-px bg-slate-300" />

                  <EmployeeCard
                    name={department.manager}
                    role={department.role}
                    type="manager"
                  />

                  <div className="h-8 w-px bg-slate-300" />

                  <div className="mb-4 flex items-center gap-2 rounded-full bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700">
                    <Building2 size={14} />
                    {department.name}
                  </div>

                  <div className="flex w-full flex-col items-center gap-3 border-t border-slate-200 pt-4">
                    {department.employees.map((employee) => (
                      <EmployeeCard
                        key={employee.name}
                        name={employee.name}
                        role={employee.role}
                        type="employee"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          Organization chart currently displays sample employee data.
        </p>
      </div>
    </DashboardLayout>
  );
}
