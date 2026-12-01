"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Wallet,
  Users,
  CheckCircle,
  Clock,
  Search,
  FileText,
  Printer,
  X,
  Pencil,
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
  basicSalary?: string | number;
  hra?: string | number;
  allowances?: string | number;
};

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

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const getAmount = (value: string | number | undefined) => {
  const number = Number(value || 0);

  return Number.isFinite(number) && number >= 0 ? number : 0;
};

const getName = (employee: Employee) =>
  employee.name ||
  [employee.firstName, employee.middleName, employee.lastName]
    .filter(Boolean)
    .join(" ") ||
  "Unnamed Employee";

export default function PayrollPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);

  // Prerender-safe initial state
  const [month, setMonth] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editing, setEditing] = useState<Payroll | null>(null);
  const [selected, setSelected] = useState<Payroll | null>(null);
  const [message, setMessage] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  const [salaryForm, setSalaryForm] = useState({
    basicSalary: "0",
    hra: "0",
    allowances: "0",
    deductions: "0",
  });

  // Load current month and browser storage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();

      const currentMonth = `${now.getFullYear()}-${String(
        now.getMonth() + 1,
      ).padStart(2, "0")}`;

      setMonth(currentMonth);

      try {
        const employeeData = localStorage.getItem("employees");
        const payrollData = localStorage.getItem(STORAGE_KEY);

        const parsedEmployees = employeeData ? JSON.parse(employeeData) : [];

        const parsedPayrolls = payrollData ? JSON.parse(payrollData) : [];

        if (!Array.isArray(parsedEmployees) || !Array.isArray(parsedPayrolls)) {
          throw new Error("Invalid storage data.");
        }

        setEmployees(parsedEmployees);
        setPayrolls(parsedPayrolls);
        setIsLoaded(true);
      } catch {
        setMessage("Unable to load payroll data.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Save payroll records
  const savePayrolls = (updated: Payroll[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      setPayrolls(updated);

      return true;
    } catch {
      setMessage("Unable to save payroll data.");
      return false;
    }
  };

  // Filter payroll by selected month
  const monthPayrolls = useMemo(() => {
    if (!month || !isLoaded) return [];

    return payrolls.filter((p) => p.month === month);
  }, [payrolls, month, isLoaded]);

  // Search and status filtering
  const filteredPayrolls = useMemo(() => {
    return monthPayrolls.filter((p) => {
      const matchesSearch = `${p.employeeName} ${p.employeeId} ${p.department}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus = statusFilter === "All" || p.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [monthPayrolls, search, statusFilter]);

  // Payroll statistics
  const totalPayroll = monthPayrolls.reduce((sum, p) => sum + p.netSalary, 0);

  const paidAmount = monthPayrolls
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.netSalary, 0);

  const pendingAmount = monthPayrolls
    .filter((p) => p.status !== "Paid")
    .reduce((sum, p) => sum + p.netSalary, 0);

  const approvedCount = monthPayrolls.filter(
    (p) => p.status === "Approved",
  ).length;

  // Generate payroll
  const generatePayroll = () => {
    if (!isLoaded) {
      setMessage("Payroll data is not available.");
      return;
    }

    if (!month) {
      setMessage("Please select a payroll month.");
      return;
    }

    if (!employees.length) {
      setMessage("Please add employees before generating payroll.");
      return;
    }

    const existingIds = new Set(monthPayrolls.map((p) => p.employeeId));

    // Safe: runs only after button click
    const generatedAt = new Date().toISOString();

    const newPayrolls: Payroll[] = employees
      .filter((employee) => {
        const id = String(employee.employeeId || employee.id || "");

        return id && !existingIds.has(id);
      })
      .map((employee) => {
        const employeeId = String(employee.employeeId || employee.id);

        const basicSalary = getAmount(employee.basicSalary);

        const hra = getAmount(employee.hra);

        const allowances = getAmount(employee.allowances);

        return {
          id: `${month}-${employeeId}`,
          employeeId,
          employeeName: getName(employee),
          department: employee.department || "Not Assigned",
          designation: employee.designation || "Not Assigned",
          month,
          basicSalary,
          hra,
          allowances,
          deductions: 0,
          netSalary: basicSalary + hra + allowances,
          status: "Pending",
          generatedAt,
        };
      });

    if (!newPayrolls.length) {
      setMessage("Payroll already generated for all employees.");
      return;
    }

    if (savePayrolls([...payrolls, ...newPayrolls])) {
      setMessage(
        `${newPayrolls.length} payroll records generated successfully.`,
      );
    }
  };

  // Open salary edit modal
  const openEdit = (record: Payroll) => {
    if (record.status !== "Pending") {
      setMessage("Only Pending payroll can be edited.");
      return;
    }

    setEditing(record);

    setSalaryForm({
      basicSalary: String(record.basicSalary),
      hra: String(record.hra),
      allowances: String(record.allowances),
      deductions: String(record.deductions),
    });
  };

  // Save salary changes
  const saveEdit = () => {
    if (!editing) return;

    const basicSalary = Number(salaryForm.basicSalary);
    const hra = Number(salaryForm.hra);
    const allowances = Number(salaryForm.allowances);
    const deductions = Number(salaryForm.deductions);

    const values = [basicSalary, hra, allowances, deductions];

    if (values.some((value) => !Number.isFinite(value) || value < 0)) {
      setMessage("Please enter valid salary amounts.");
      return;
    }

    const gross = basicSalary + hra + allowances;

    if (deductions > gross) {
      setMessage("Deductions cannot exceed total earnings.");
      return;
    }

    const updated = payrolls.map((p) =>
      p.id === editing.id
        ? {
            ...p,
            basicSalary,
            hra,
            allowances,
            deductions,
            netSalary: gross - deductions,
          }
        : p,
    );

    if (savePayrolls(updated)) {
      setEditing(null);
      setMessage("Salary details updated successfully.");
    }
  };

  // Approve payroll
  const approvePayroll = (id: string) => {
    const record = payrolls.find((p) => p.id === id);

    if (!record || record.status !== "Pending") return;

    const confirmed = window.confirm(
      `Approve salary of ${record.employeeName} (${formatMoney(
        record.netSalary,
      )})?`,
    );

    if (!confirmed) return;

    const updated = payrolls.map((p) =>
      p.id === id ? { ...p, status: "Approved" as const } : p,
    );

    if (savePayrolls(updated)) {
      setMessage("Payroll approved successfully.");
    }
  };

  // Mark payroll as paid
  const markPaid = (id: string) => {
    const record = payrolls.find((p) => p.id === id);

    if (!record || record.status !== "Approved") {
      setMessage("Only approved payroll can be marked as Paid.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm that ${formatMoney(
        record.netSalary,
      )} has been transferred to ${record.employeeName}?`,
    );

    if (!confirmed) return;

    const updated = payrolls.map((p) =>
      p.id === id
        ? {
            ...p,
            status: "Paid" as const,
            paidAt: new Date().toISOString(),
          }
        : p,
    );

    if (savePayrolls(updated)) {
      setMessage("Payment marked as Paid successfully.");
    }
  };

  // Payroll status colors
  const statusStyle = (status: Payroll["status"]) => {
    if (status === "Paid") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Approved") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  // Print payslip
  const printPayslip = () => {
    window.print();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Payroll Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Admin control panel for employee salaries.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Month Selector */}
            <input
              type="month"
              value={month}
              disabled={!isLoaded}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50"
            />

            {/* Generate Payroll Button */}
            <button
              onClick={generatePayroll}
              disabled={!isLoaded || !month}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Wallet size={17} />
              Generate Payroll
            </button>
          </div>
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

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Employees"
            value={String(employees.length)}
            icon={<Users size={22} />}
            color="blue"
          />

          <StatCard
            title="Total Payroll"
            value={formatMoney(totalPayroll)}
            icon={<Wallet size={22} />}
            color="purple"
          />

          <StatCard
            title="Paid Salary"
            value={formatMoney(paidAmount)}
            icon={<CheckCircle size={22} />}
            color="green"
          />

          <StatCard
            title="Pending Salary"
            value={formatMoney(pendingAmount)}
            icon={<Clock size={22} />}
            color="orange"
          />
        </div>

        {/* Payroll Summary */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SummaryCard
            title="Generated Payroll"
            value={String(monthPayrolls.length)}
          />

          <SummaryCard title="Approved Payroll" value={String(approvedCount)} />

          <SummaryCard
            title="Pending Approval"
            value={String(
              monthPayrolls.filter((p) => p.status === "Pending").length,
            )}
          />
        </div>

        {/* Payroll Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          {/* Table Header */}
          <div className="flex flex-col justify-between gap-4 border-b p-4 md:flex-row md:items-center">
            <div>
              <h2 className="font-semibold text-gray-800">
                Employee Salary Records
              </h2>

              <p className="text-xs text-gray-500">
                Manage monthly salary and payments.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm sm:w-56"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                <option value="All">All Status</option>

                <option value="Pending">Pending</option>

                <option value="Approved">Approved</option>

                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>

                  <th className="px-5 py-4">Department</th>

                  <th className="px-5 py-4">Basic Salary</th>

                  <th className="px-5 py-4">HRA</th>

                  <th className="px-5 py-4">Allowances</th>

                  <th className="px-5 py-4">Deductions</th>

                  <th className="px-5 py-4">Net Salary</th>

                  <th className="px-5 py-4">Status</th>

                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {/* Loading State */}
                {!isLoaded && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      {message
                        ? "Payroll data could not be loaded."
                        : "Loading payroll records..."}
                    </td>
                  </tr>
                )}

                {/* Payroll Records */}
                {filteredPayrolls.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    {/* Employee */}
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {record.employeeName}
                      </p>

                      <p className="text-xs text-gray-500">
                        {record.employeeId}
                      </p>
                    </td>

                    {/* Department */}
                    <td className="px-5 py-4">{record.department}</td>

                    {/* Basic Salary */}
                    <td className="px-5 py-4">
                      {formatMoney(record.basicSalary)}
                    </td>

                    {/* HRA */}
                    <td className="px-5 py-4">{formatMoney(record.hra)}</td>

                    {/* Allowances */}
                    <td className="px-5 py-4">
                      {formatMoney(record.allowances)}
                    </td>

                    {/* Deductions */}
                    <td className="px-5 py-4 text-red-600">
                      {formatMoney(record.deductions)}
                    </td>

                    {/* Net Salary */}
                    <td className="px-5 py-4 font-bold">
                      {formatMoney(record.netSalary)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          record.status,
                        )}`}
                      >
                        {record.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {/* Edit Salary */}
                        <button
                          title="Edit salary"
                          onClick={() => openEdit(record)}
                          disabled={record.status !== "Pending"}
                          className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* View Payslip */}
                        <button
                          title="View payslip"
                          onClick={() => setSelected(record)}
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <FileText size={16} />
                        </button>

                        {/* Approve Payroll */}
                        {record.status === "Pending" && (
                          <button
                            onClick={() => approvePayroll(record.id)}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            Approve
                          </button>
                        )}

                        {/* Mark Paid */}
                        {record.status === "Approved" && (
                          <button
                            onClick={() => markPaid(record.id)}
                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Empty State */}
                {isLoaded && filteredPayrolls.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-12 text-center">
                      <Wallet
                        size={36}
                        className="mx-auto mb-3 text-gray-300"
                      />

                      <p className="font-semibold text-gray-700">
                        No payroll records found
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Select a month and click Generate Payroll.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Salary Modal */}
        {editing && (
          <Modal title="Edit Employee Salary" onClose={() => setEditing(null)}>
            <p className="mb-4 text-sm text-gray-600">
              Employee: <b>{editing.employeeName}</b>
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ["basicSalary", "Basic Salary"],
                ["hra", "HRA"],
                ["allowances", "Allowances"],
                ["deductions", "Deductions"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    {label} (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={salaryForm[key as keyof typeof salaryForm]}
                    onChange={(e) =>
                      setSalaryForm((previous) => ({
                        ...previous,
                        [key]: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setEditing(null)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={saveEdit}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </Modal>
        )}

        {/* Payslip Modal */}
        {selected && (
          <Modal title="Employee Payslip" onClose={() => setSelected(null)}>
            <div id="payslip" className="space-y-4 text-sm">
              {/* Payslip Header */}
              <div className="border-b pb-4 text-center">
                <h2 className="text-xl font-bold text-gray-900">
                  Office Attendance System
                </h2>

                <p className="text-gray-500">Salary Payslip</p>

                <p className="mt-2 font-semibold">{selected.month}</p>
              </div>

              {/* Employee Details */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-gray-500">Employee Name</p>

                  <b>{selected.employeeName}</b>
                </div>

                <div>
                  <p className="text-gray-500">Employee ID</p>

                  <b>{selected.employeeId}</b>
                </div>

                <div>
                  <p className="text-gray-500">Department</p>

                  <b>{selected.department}</b>
                </div>

                <div>
                  <p className="text-gray-500">Designation</p>

                  <b>{selected.designation}</b>
                </div>
              </div>

              {/* Salary Details */}
              <div className="rounded-lg border">
                <SalaryRow label="Basic Salary" amount={selected.basicSalary} />

                <SalaryRow label="HRA" amount={selected.hra} />

                <SalaryRow label="Allowances" amount={selected.allowances} />

                <SalaryRow
                  label="Deductions"
                  amount={selected.deductions}
                  negative
                />

                <div className="flex justify-between bg-gray-50 p-3 text-base font-bold">
                  <span>Net Salary</span>

                  <span className="text-green-700">
                    {formatMoney(selected.netSalary)}
                  </span>
                </div>
              </div>

              {/* Payment Status */}
              <p className="text-center text-xs text-gray-500">
                Payment Status: {selected.status}
              </p>

              {/* Paid Date */}
              {selected.paidAt && (
                <p className="text-center text-xs text-gray-500">
                  Paid on:{" "}
                  {new Date(selected.paidAt).toLocaleDateString("en-IN")}
                </p>
              )}
            </div>

            {/* Print Button */}
            <div className="mt-5 flex justify-end">
              <button
                onClick={printPayslip}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                <Printer size={16} />
                Print Payslip
              </button>
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
}

// Statistics Card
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

// Summary Card
function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>

      <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}

// Reusable Modal
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

// Salary Row
function SalaryRow({
  label,
  amount,
  negative = false,
}: {
  label: string;
  amount: number;
  negative?: boolean;
}) {
  return (
    <div className="flex justify-between border-b p-3">
      <span>{label}</span>

      <b className={negative ? "text-red-600" : "text-gray-800"}>
        {negative ? "- " : ""}
        {formatMoney(amount)}
      </b>
    </div>
  );
}
