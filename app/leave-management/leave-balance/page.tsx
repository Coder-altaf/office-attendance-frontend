"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Search,
  Users,
  CalendarDays,
  CheckCircle,
  Clock,
  BriefcaseBusiness,
  Edit,
  X,
  Save,
} from "lucide-react";

type Employee = {
  id: string | number;
  name?: string;
  employeeName?: string;
  employee_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  department?: string;
  employee_id?: string;
};

type LeaveRequest = {
  id: string | number;
  employeeId?: string | number;
  employee_id?: string | number;
  user_id?: string | number;
  employeeName?: string;
  employee_name?: string;
  name?: string;
  leaveType?: string;
  leave_type?: string;
  fromDate?: string;
  toDate?: string;
  startDate?: string;
  endDate?: string;
  days?: number;
  status?: string;
};

type Allocation = {
  casual: number;
  sick: number;
  earned: number;
};

type BalanceRecord = {
  employeeId: string | number;
  casual: number;
  sick: number;
  earned: number;
};

const DEFAULT_ALLOCATION: Allocation = {
  casual: 12,
  sick: 10,
  earned: 15,
};

const STORAGE_EMPLOYEES = "employees";
const STORAGE_REQUESTS = "leaveRequests";
const STORAGE_BALANCES = "leaveBalances";

function getEmployeeName(employee: Employee) {
  return (
    employee.name ||
    employee.employeeName ||
    employee.employee_name ||
    [employee.first_name, employee.last_name].filter(Boolean).join(" ") ||
    "Unnamed Employee"
  );
}

function getRequestDays(item: LeaveRequest) {
  if (typeof item.days === "number" && item.days > 0) {
    return item.days;
  }

  const from = item.fromDate || item.startDate;
  const to = item.toDate || item.endDate;

  if (!from || !to) return 0;

  const start = new Date(from);
  const end = new Date(to);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;

  return Math.max(
    0,
    Math.round(
      (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
        Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
        86400000,
    ) + 1,
  );
}

function getRequestType(request: LeaveRequest) {
  const type = (request.leaveType || request.leave_type || "")
    .toLowerCase()
    .trim();

  if (["casual", "casual leave", "cl"].includes(type)) return "casual";
  if (["sick", "sick leave", "sl"].includes(type)) return "sick";
  if (["earned", "earned leave", "el"].includes(type)) return "earned";

  return null;
}

function getRequestStatus(request: LeaveRequest) {
  return (request.status || "Pending").toLowerCase();
}

export default function AdminLeaveBalancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [allocations, setAllocations] = useState<Record<string, Allocation>>(
    {},
  );

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Employee | null>(null);
  const [form, setForm] = useState<Allocation>(DEFAULT_ALLOCATION);
  const [toast, setToast] = useState("");

  const loadData = () => {
    try {
      const employeeData = JSON.parse(
        localStorage.getItem(STORAGE_EMPLOYEES) || "[]",
      );

      const requestData = JSON.parse(
        localStorage.getItem(STORAGE_REQUESTS) || "[]",
      );

      const balanceData = JSON.parse(
        localStorage.getItem(STORAGE_BALANCES) || "{}",
      );

      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      setRequests(Array.isArray(requestData) ? requestData : []);
      setAllocations(
        balanceData &&
          typeof balanceData === "object" &&
          !Array.isArray(balanceData)
          ? balanceData
          : {},
      );
    } catch {
      setEmployees([]);
      setRequests([]);
      setAllocations({});
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();

    window.addEventListener("storage", loadData);

    return () => window.removeEventListener("storage", loadData);
  }, []);

  // Employee-wise leave calculation
  const employeeData = useMemo(() => {
    return employees.map((employee) => {
      const employeeRequests = requests.filter((request) => {
        const requestId =
          request.employeeId ?? request.employee_id ?? request.user_id;

        if (requestId !== undefined && requestId !== null) {
          return String(requestId) === String(employee.id);
        }

        const requestName =
          request.employeeName || request.employee_name || request.name;

        return (
          !!requestName &&
          requestName.toLowerCase() === getEmployeeName(employee).toLowerCase()
        );
      });

      const allocation = {
        ...DEFAULT_ALLOCATION,
        ...(allocations[String(employee.id)] || {}),
      };

      const calculate = (type: keyof Allocation) => {
        const matching = employeeRequests.filter(
          (request) => getRequestType(request) === type,
        );

        const used = matching
          .filter((request) => getRequestStatus(request) === "approved")
          .reduce((sum, request) => sum + getRequestDays(request), 0);

        const pending = matching
          .filter((request) => getRequestStatus(request) === "pending")
          .reduce((sum, request) => sum + getRequestDays(request), 0);

        return {
          total: allocation[type],
          used,
          pending,
          available: Math.max(allocation[type] - used, 0),
        };
      };

      const casual = calculate("casual");
      const sick = calculate("sick");
      const earned = calculate("earned");

      return {
        employee,
        casual,
        sick,
        earned,
        total: casual.total + sick.total + earned.total,
        used: casual.used + sick.used + earned.used,
        pending: casual.pending + sick.pending + earned.pending,
        available: casual.available + sick.available + earned.available,
      };
    });
  }, [employees, requests, allocations]);

  const filteredEmployees = employeeData.filter((item) => {
    const name = getEmployeeName(item.employee).toLowerCase();
    const email = (item.employee.email || "").toLowerCase();
    const id = String(
      item.employee.employee_id || item.employee.id,
    ).toLowerCase();

    const query = search.toLowerCase();

    return name.includes(query) || email.includes(query) || id.includes(query);
  });

  const summary = {
    employees: employees.length,
    total: employeeData.reduce((sum, item) => sum + item.total, 0),
    used: employeeData.reduce((sum, item) => sum + item.used, 0),
    pending: employeeData.reduce((sum, item) => sum + item.pending, 0),
    available: employeeData.reduce((sum, item) => sum + item.available, 0),
  };

  const openEdit = (employee: Employee) => {
    setSelected(employee);
    setForm({
      ...DEFAULT_ALLOCATION,
      ...(allocations[String(employee.id)] || {}),
    });
  };

  const saveAllocation = () => {
    if (!selected) return;

    const updated = {
      ...allocations,
      [String(selected.id)]: form,
    };

    localStorage.setItem(STORAGE_BALANCES, JSON.stringify(updated));
    setAllocations(updated);
    setSelected(null);

    setToast("Leave balance updated successfully!");

    setTimeout(() => setToast(""), 2500);
  };

  const updateField = (key: keyof Allocation, value: string) => {
    setForm((previous) => ({
      ...previous,
      [key]: Math.max(0, Number(value) || 0),
    }));
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen space-y-6 bg-gray-50">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Leave Balance Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor leave balances of all employees.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Employees"
            value={summary.employees}
            subtitle="Registered employees"
            icon={<Users size={23} />}
            color="blue"
          />

          <SummaryCard
            title="Total Leaves"
            value={summary.total}
            subtitle="Allocated leaves"
            icon={<CalendarDays size={23} />}
            color="purple"
          />

          <SummaryCard
            title="Used Leaves"
            value={summary.used}
            subtitle="Approved leave days"
            icon={<CheckCircle size={23} />}
            color="green"
          />

          <SummaryCard
            title="Pending Leaves"
            value={summary.pending}
            subtitle="Waiting for approval"
            icon={<Clock size={23} />}
            color="orange"
          />
        </div>

        {/* Employee Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                All Employee Leave Balances
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Individual leave allocation and remaining balance.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="whitespace-nowrap p-4">Employee</th>
                  <th className="whitespace-nowrap p-4">Employee ID</th>
                  <th className="whitespace-nowrap p-4">Casual Leave</th>
                  <th className="whitespace-nowrap p-4">Sick Leave</th>
                  <th className="whitespace-nowrap p-4">Earned Leave</th>
                  <th className="whitespace-nowrap p-4">Total</th>
                  <th className="whitespace-nowrap p-4">Used</th>
                  <th className="whitespace-nowrap p-4">Available</th>
                  <th className="whitespace-nowrap p-4">Pending</th>
                  <th className="whitespace-nowrap p-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="p-10 text-center text-gray-500">
                      Loading employees...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-10 text-center">
                      <Users size={38} className="mx-auto mb-3 text-gray-300" />
                      <p className="font-semibold text-gray-700">
                        No Employees Found
                      </p>
                      <p className="mt-1 text-gray-500">
                        Add employees or try another search.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((item) => (
                    <tr key={item.employee.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap p-4">
                        <p className="font-semibold text-gray-800">
                          {getEmployeeName(item.employee)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.employee.email || "No email"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap p-4 text-gray-600">
                        {item.employee.employee_id || item.employee.id}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {item.casual.available} / {item.casual.total}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {item.sick.available} / {item.sick.total}
                      </td>

                      <td className="whitespace-nowrap p-4">
                        {item.earned.available} / {item.earned.total}
                      </td>

                      <td className="whitespace-nowrap p-4 font-semibold">
                        {item.total}
                      </td>

                      <td className="whitespace-nowrap p-4 text-red-600">
                        {item.used}
                      </td>

                      <td className="whitespace-nowrap p-4 font-semibold text-green-600">
                        {item.available}
                      </td>

                      <td className="whitespace-nowrap p-4 text-orange-600">
                        {item.pending}
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => openEdit(item.employee)}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 font-medium text-blue-600 hover:bg-blue-100"
                        >
                          <Edit size={15} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t bg-gray-50 px-5 py-3 text-sm text-gray-500">
            Showing {filteredEmployees.length} of {employees.length} employees
          </div>
        </div>

        {/* Edit Allocation Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Edit Leave Allocation
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {getEmployeeName(selected)}
                  </p>
                </div>

                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {(
                  [
                    ["casual", "Casual Leave"],
                    ["sick", "Sick Leave"],
                    ["earned", "Earned Leave"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      {label}
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={form[key]}
                      onChange={(e) => updateField(key, e.target.value)}
                      className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                Total Allocated:{" "}
                <strong>{form.casual + form.sick + form.earned} Days</strong>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setSelected(null)}
                  className="flex-1 rounded-lg border py-2.5 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  onClick={saveAllocation}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700"
                >
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Toast */}
        {toast && (
          <div className="fixed right-5 top-5 z-[70] flex items-center gap-3 rounded-xl border border-green-200 bg-white px-5 py-4 shadow-lg">
            <CheckCircle className="text-green-600" size={23} />
            <p className="text-sm font-semibold text-gray-800">{toast}</p>
            <button onClick={() => setToast("")}>
              <X size={17} />
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Reusable Summary Card
function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-800">{value}</h2>
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
      </div>
    </div>
  );
}
