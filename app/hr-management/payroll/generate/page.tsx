
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";

import {
  ArrowLeft,
  Calculator,
  Users,
  Wallet,
  CheckCircle,
  Search,
  X,
  FileText,
} from "lucide-react";

// Employee Type
type Employee = {
  id?: string;
  employeeId?: string;
  name?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  department?: string;
  designation?: string;
  basicSalary?: string | number;
  hra?: string | number;
  allowances?: string | number;
};

// Payroll Type
type Payroll = {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: "Pending" | "Approved" | "Paid";
  generatedAt: string;
  paidAt?: string;
};

const STORAGE_KEY = "payrollRecords";

// Format Indian Currency
const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

// Validate Amount
const amount = (value: string | number | undefined) => {
  const number = Number(value || 0);

  return Number.isFinite(number) && number >= 0
    ? number
    : 0;
};

// Get Employee Name
const employeeName = (employee: Employee) =>
  employee.name ||
  [
    employee.firstName,
    employee.middleName,
    employee.lastName,
  ]
    .filter(Boolean)
    .join(" ") ||
  "Unnamed Employee";

export default function GeneratePayrollPage() {
  const router = useRouter();

  // States
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);

  // Prerender-safe initial month
  const [month, setMonth] = useState("");

  const [search, setSearch] = useState("");

  const [deductions, setDeductions] = useState<
    Record<string, string>
  >({});

  const [message, setMessage] = useState("");
  const [generated, setGenerated] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load current month and browser storage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();

      const currentMonth = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}`;

      setMonth(currentMonth);

      try {
        const employeeData = localStorage.getItem("employees");
        const payrollData = localStorage.getItem(STORAGE_KEY);

        if (employeeData) {
          const parsedEmployees = JSON.parse(employeeData);

          setEmployees(
            Array.isArray(parsedEmployees)
              ? parsedEmployees
              : []
          );
        }

        if (payrollData) {
          const parsedPayrolls = JSON.parse(payrollData);

          setPayrolls(
            Array.isArray(parsedPayrolls)
              ? parsedPayrolls
              : []
          );
        }
      } catch {
        setMessage(
          "Unable to load employee or payroll data."
        );
      } finally {
        setIsLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Already generated employee IDs
  const existingIds = useMemo(
    () =>
      new Set(
        payrolls
          .filter((payroll) => payroll.month === month)
          .map((payroll) => payroll.employeeId)
      ),
    [payrolls, month]
  );

  // Employees whose payroll is pending
  const pendingEmployees = useMemo(() => {
    if (!month || !isLoaded) return [];

    return employees.filter((employee) => {
      const id = String(
        employee.employeeId || employee.id || ""
      );

      return id && !existingIds.has(id);
    });
  }, [employees, existingIds, month, isLoaded]);

  // Search Employees
  const filteredEmployees = pendingEmployees.filter(
    (employee) =>
      `${employeeName(employee)} ${
        employee.employeeId || employee.id
      } ${employee.department || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // Salary Calculations
  const totalBasic = pendingEmployees.reduce(
    (sum, employee) =>
      sum + amount(employee.basicSalary),
    0
  );

  const totalHra = pendingEmployees.reduce(
    (sum, employee) => sum + amount(employee.hra),
    0
  );

  const totalAllowances = pendingEmployees.reduce(
    (sum, employee) =>
      sum + amount(employee.allowances),
    0
  );

  const totalDeductions = pendingEmployees.reduce(
    (sum, employee) =>
      sum +
      amount(
        deductions[
          String(employee.employeeId || employee.id)
        ]
      ),
    0
  );

  const totalNet =
    totalBasic +
    totalHra +
    totalAllowances -
    totalDeductions;

  // Generate Payroll
  const generatePayroll = () => {
    if (!isLoaded) {
      setMessage("Please wait while data is loading.");
      return;
    }

    if (!month) {
      setMessage("Please select a payroll month.");
      return;
    }

    if (!pendingEmployees.length) {
      setMessage(
        "No new employees available for this month's payroll."
      );
      return;
    }

    // Validate Deductions
    const invalidDeduction = pendingEmployees.some(
      (employee) => {
        const id = String(
          employee.employeeId || employee.id
        );

        const basic = amount(employee.basicSalary);
        const hra = amount(employee.hra);
        const allowances = amount(employee.allowances);
        const deduction = Number(deductions[id] || 0);

        return (
          !Number.isFinite(deduction) ||
          deduction < 0 ||
          deduction > basic + hra + allowances
        );
      }
    );

    if (invalidDeduction) {
      setMessage(
        "Please check deductions. They cannot exceed total earnings."
      );
      return;
    }

    // Safe: executed inside button click handler
    const now = new Date().toISOString();

    const newPayrolls: Payroll[] = pendingEmployees.map(
      (employee) => {
        const id = String(
          employee.employeeId || employee.id
        );

        const basicSalary = amount(employee.basicSalary);
        const hra = amount(employee.hra);
        const allowances = amount(employee.allowances);
        const deduction = Number(deductions[id] || 0);

        return {
          id: `${month}-${id}`,
          employeeId: id,
          employeeName: employeeName(employee),
          department:
            employee.department || "Not Assigned",
          designation:
            employee.designation || "Not Assigned",
          month,
          basicSalary,
          hra,
          allowances,
          deductions: deduction,
          netSalary:
            basicSalary + hra + allowances - deduction,
          status: "Pending",
          generatedAt: now,
        };
      }
    );

    try {
      const latestData = localStorage.getItem(STORAGE_KEY);

      const parsedRecords = latestData
        ? JSON.parse(latestData)
        : [];

      if (!Array.isArray(parsedRecords)) {
        setMessage("Invalid payroll data in browser storage.");
        return;
      }

      const latestRecords: Payroll[] = parsedRecords;

      // Prevent Duplicate Payroll
      const latestIds = new Set(
        latestRecords
          .filter((payroll) => payroll.month === month)
          .map((payroll) => payroll.employeeId)
      );

      const safeRecords = newPayrolls.filter(
        (payroll) => !latestIds.has(payroll.employeeId)
      );

      if (!safeRecords.length) {
        setPayrolls(latestRecords);
        setMessage("Payroll has already been generated.");
        return;
      }

      const updated = [...latestRecords, ...safeRecords];

      // Save Payroll
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );

      setPayrolls(updated);
      setGenerated(true);

      setMessage(
        `${safeRecords.length} employee payroll records generated successfully.`
      );
    } catch {
      setMessage(
        "Unable to save payroll. Please check browser storage."
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">

            <button
              onClick={() =>
                router.push("/hr-management/payroll")
              }
              className="rounded-lg border p-2 hover:bg-gray-100"
            >
              <ArrowLeft size={19} />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Generate Payroll
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Generate monthly salary for your employees.
              </p>
            </div>
          </div>

          {/* Month Selector */}
          <input
            type="month"
            value={month}
            disabled={!isLoaded}
            onChange={(e) => {
              setMonth(e.target.value);
              setGenerated(false);
              setMessage("");
            }}
            className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
          />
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

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Employees to Process"
            value={String(pendingEmployees.length)}
            icon={<Users size={22} />}
            color="blue"
          />

          <SummaryCard
            title="Basic Salary"
            value={money(totalBasic)}
            icon={<Wallet size={22} />}
            color="purple"
          />

          <SummaryCard
            title="Total Deductions"
            value={money(totalDeductions)}
            icon={<Calculator size={22} />}
            color="orange"
          />

          <SummaryCard
            title="Estimated Net Payroll"
            value={money(totalNet)}
            icon={<CheckCircle size={22} />}
            color="green"
          />
        </div>

        {/* Employee Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          {/* Table Header */}
          <div className="flex flex-col justify-between gap-3 border-b p-4 sm:flex-row sm:items-center">

            <div>
              <h2 className="font-semibold text-gray-800">
                Employee Salary Details
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Review salary and enter deductions before
                generating payroll.
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search employee..."
                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm sm:w-64"
              />
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">
                    Employee
                  </th>

                  <th className="px-5 py-4">
                    Department
                  </th>

                  <th className="px-5 py-4">
                    Basic Salary
                  </th>

                  <th className="px-5 py-4">
                    HRA
                  </th>

                  <th className="px-5 py-4">
                    Allowances
                  </th>

                  <th className="px-5 py-4">
                    Deductions
                  </th>

                  <th className="px-5 py-4">
                    Net Salary
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {/* Loading State */}
                {!isLoaded && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      Loading employee data...
                    </td>
                  </tr>
                )}

                {/* Employee Records */}
                {filteredEmployees.map((employee) => {
                  const id = String(
                    employee.employeeId || employee.id
                  );

                  const basic = amount(
                    employee.basicSalary
                  );

                  const hra = amount(employee.hra);

                  const allowances = amount(
                    employee.allowances
                  );

                  const deduction = Number(
                    deductions[id] || 0
                  );

                  const validDeduction =
                    Number.isFinite(deduction) &&
                    deduction >= 0 &&
                    deduction <= basic + hra + allowances;

                  return (
                    <tr
                      key={id}
                      className="hover:bg-gray-50"
                    >
                      {/* Employee */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {employeeName(employee)}
                        </p>

                        <p className="text-xs text-gray-500">
                          {id}
                        </p>
                      </td>

                      {/* Department */}
                      <td className="px-5 py-4">
                        {employee.department ||
                          "Not Assigned"}
                      </td>

                      {/* Basic Salary */}
                      <td className="px-5 py-4">
                        {money(basic)}
                      </td>

                      {/* HRA */}
                      <td className="px-5 py-4">
                        {money(hra)}
                      </td>

                      {/* Allowances */}
                      <td className="px-5 py-4">
                        {money(allowances)}
                      </td>

                      {/* Deductions */}
                      <td className="px-5 py-4">
                        <input
                          type="number"
                          min="0"
                          value={deductions[id] ?? "0"}
                          onChange={(e) =>
                            setDeductions((previous) => ({
                              ...previous,
                              [id]: e.target.value,
                            }))
                          }
                          className={`w-28 rounded-lg border px-2 py-2 outline-none ${
                            validDeduction
                              ? "border-gray-300 focus:border-blue-500"
                              : "border-red-500"
                          }`}
                        />
                      </td>

                      {/* Net Salary */}
                      <td className="px-5 py-4 font-bold text-gray-900">
                        {money(
                          basic +
                            hra +
                            allowances -
                            (validDeduction ? deduction : 0)
                        )}
                      </td>
                    </tr>
                  );
                })}

                {/* Empty State */}
                {isLoaded &&
                  filteredEmployees.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center"
                      >
                        <FileText
                          size={35}
                          className="mx-auto mb-3 text-gray-300"
                        />

                        <p className="font-semibold text-gray-700">
                          No employees available
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {!month
                            ? "Please select a payroll month."
                            : search
                              ? "No employees match your search."
                              : "Employees already processed for this month will not appear here."}
                        </p>
                      </td>
                    </tr>
                  )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="flex flex-col justify-between gap-4 border-t bg-gray-50 p-4 sm:flex-row sm:items-center">

            <div>
              <p className="text-xs text-gray-500">
                Total estimated net payroll
              </p>

              <h2 className="text-xl font-bold text-gray-900">
                {money(totalNet)}
              </h2>
            </div>

            {/* Generate Button */}
            <button
              onClick={generatePayroll}
              disabled={
                !isLoaded ||
                !month ||
                pendingEmployees.length === 0 ||
                generated
              }
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle size={18} />
              Generate Payroll
            </button>
          </div>
        </div>

        {/* Success Message */}
        {generated && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center">

            <div>
              <h3 className="font-semibold text-green-800">
                Payroll generated successfully!
              </h3>

              <p className="mt-1 text-sm text-green-700">
                Records are now available in Admin Payroll
                Management with Pending status.
              </p>
            </div>

            <button
              onClick={() =>
                router.push("/hr-management/payroll")
              }
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              View Payroll
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Summary Card Component
function SummaryCard({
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
    orange: "bg-orange-50 text-orange-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div
          className={`rounded-lg p-3 ${styles[color]}`}
        >
          {icon}
        </div>
      </div>

      <h2 className="mt-3 text-xl font-bold text-gray-900">
        {value}
      </h2>
    </div>
  );
}
