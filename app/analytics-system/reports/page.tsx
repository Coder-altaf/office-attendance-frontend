"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  Search,
  Download,
  FileText,
  RefreshCw,
} from "lucide-react";

type ReportType = "Employees" | "Attendance" | "Leave" | "Payroll";

type RecordItem = Record<string, unknown>;

const reportTypes: {
  name: ReportType;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    name: "Employees",
    icon: <Users size={21} />,
    description: "Employee details and department records",
  },
  {
    name: "Attendance",
    icon: <CalendarCheck size={21} />,
    description: "Employee attendance records",
  },
  {
    name: "Leave",
    icon: <CalendarDays size={21} />,
    description: "Employee leave requests and status",
  },
  {
    name: "Payroll",
    icon: <Wallet size={21} />,
    description: "Monthly salary and payment records",
  },
];

const storageKeys: Record<ReportType, string[]> = {
  Employees: ["employees"],
  Attendance: ["attendanceRecords", "attendance"],
  Leave: ["leaveRequests", "leaveRequestsData"],
  Payroll: ["payrollRecords"],
};

function readArray(value: unknown): RecordItem[] {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is RecordItem => typeof item === "object" && item !== null,
    );
  }

  if (typeof value === "object" && value !== null) {
    const obj = value as Record<string, unknown>;

    for (const key of ["data", "items", "records", "results"]) {
      if (Array.isArray(obj[key])) {
        return readArray(obj[key]);
      }
    }
  }

  return [];
}

function getDate(record: RecordItem): string {
  const keys = [
    "date",
    "attendanceDate",
    "checkInDate",
    "joiningDate",
    "reviewDate",
    "requestDate",
    "createdAt",
    "generatedAt",
  ];

  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value) {
      const date = value.slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    }
  }

  return "";
}

function getText(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function getEmployeeName(record: RecordItem): string {
  if (record.employeeName) return getText(record.employeeName);
  if (record.name) return getText(record.name);

  return (
    [record.firstName, record.middleName, record.lastName]
      .filter(Boolean)
      .map(getText)
      .join(" ") || "Unknown"
  );
}

function getColumns(type: ReportType): string[] {
  switch (type) {
    case "Employees":
      return [
        "employeeId",
        "name",
        "email",
        "phone",
        "department",
        "designation",
        "joiningDate",
        "status",
      ];

    case "Attendance":
      return [
        "employeeId",
        "employeeName",
        "date",
        "checkIn",
        "checkOut",
        "status",
        "workingHours",
      ];

    case "Leave":
      return [
        "employeeId",
        "employeeName",
        "leaveType",
        "fromDate",
        "toDate",
        "days",
        "status",
      ];

    case "Payroll":
      return [
        "employeeId",
        "employeeName",
        "department",
        "month",
        "basicSalary",
        "hra",
        "allowances",
        "deductions",
        "netSalary",
        "status",
      ];
  }
}

function getValue(record: RecordItem, column: string): string {
  if (column === "name" || column === "employeeName") {
    return getEmployeeName(record);
  }

  if (column === "employeeId") {
    return getText(record.employeeId || record.id);
  }

  return getText(record[column]);
}

function formatHeading(value: string) {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("Employees");

  const [records, setRecords] = useState<RecordItem[]>([]);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("");
  const [message, setMessage] = useState("");

  const loadReport = () => {
    try {
      const keys = storageKeys[reportType];
      let loaded: RecordItem[] = [];

      for (const key of keys) {
        const saved = localStorage.getItem(key);

        if (saved) {
          loaded = readArray(JSON.parse(saved));
          if (loaded.length > 0) break;
        }
      }

      setRecords(loaded);
      setMessage(
        loaded.length
          ? ""
          : `No ${reportType.toLowerCase()} records found in LocalStorage.`,
      );
    } catch {
      setRecords([]);
      setMessage("Unable to load report data.");
    }
  };

  useEffect(() => {
    loadReport();
    // Reload whenever report category or month changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reportType]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchable = [
        getEmployeeName(record),
        record.employeeId,
        record.department,
        record.designation,
        record.status,
        record.leaveType,
        record.month,
      ]
        .map(getText)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(search.toLowerCase());

      let matchesMonth = true;

      if (month) {
        if (reportType === "Payroll") {
          matchesMonth = getText(record.month) === month;
        } else {
          const date = getDate(record);
          matchesMonth = !date || date.startsWith(month);
        }
      }

      return matchesSearch && matchesMonth;
    });
  }, [records, search, month, reportType]);

  const columns = getColumns(reportType);

  const totalPayroll = filteredRecords.reduce(
    (sum, record) => sum + Number(record.netSalary || 0),
    0,
  );

  const paidCount = filteredRecords.filter(
    (record) => record.status === "Paid",
  ).length;

  const pendingCount = filteredRecords.filter(
    (record) => record.status === "Pending" || record.status === "pending",
  ).length;

  const exportCSV = () => {
    if (!filteredRecords.length) {
      setMessage("There are no records to download.");
      return;
    }

    const rows = [
      columns.map(formatHeading),
      ...filteredRecords.map((record) =>
        columns.map((column) => getValue(record, column)),
      ),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${reportType.toLowerCase()}-report-${month || "all"}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    setMessage("Report downloaded successfully.");
  };

  const changeReport = (type: ReportType) => {
    setReportType(type);
    setSearch("");
    setMonth("");
    setMessage("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Reports & Analytics
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View, filter and download your HR management reports.
            </p>
          </div>

          <button
            onClick={loadReport}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh Reports
          </button>
        </div>

        {/* Report Categories */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {reportTypes.map((item) => (
            <button
              key={item.name}
              onClick={() => changeReport(item.name)}
              className={`rounded-xl border p-5 text-left transition ${
                reportType === item.name
                  ? "border-blue-500 bg-blue-50 shadow-sm"
                  : "border-gray-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-lg p-3 ${
                    reportType === item.name
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {item.icon}
                </div>

                {reportType === item.name && (
                  <span className="text-xs font-semibold text-blue-600">
                    Selected
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                {item.name} Report
              </h3>

              <p className="mt-1 text-xs text-gray-500">{item.description}</p>
            </button>
          ))}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Records"
            value={String(filteredRecords.length)}
            icon={<FileText size={21} />}
            color="blue"
          />

          <StatCard
            title="Paid Records"
            value={String(paidCount)}
            icon={<CheckCircleIcon />}
            color="green"
          />

          <StatCard
            title="Pending Records"
            value={String(pendingCount)}
            icon={<CalendarDays size={21} />}
            color="orange"
          />

          <StatCard
            title="Net Payroll"
            value={
              reportType === "Payroll"
                ? new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  }).format(totalPayroll)
                : "—"
            }
            icon={<Wallet size={21} />}
            color="purple"
          />
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-gray-800">
                {reportType} Report
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredRecords.length} record(s)
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search records..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-60"
                />
              </div>

              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />

              <button
                onClick={exportCSV}
                disabled={filteredRecords.length === 0}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={17} />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Report Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-4">
            <h2 className="font-semibold text-gray-800">
              {reportType} Details
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  {columns.map((column) => (
                    <th key={column} className="px-5 py-4">
                      {formatHeading(column)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRecords.map((record, index) => (
                  <tr
                    key={String(record.id || record.employeeId || index)}
                    className="hover:bg-gray-50"
                  >
                    {columns.map((column) => {
                      const value = getValue(record, column);
                      const isStatus = column === "status";

                      return (
                        <td key={column} className="px-5 py-4">
                          {isStatus ? (
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                value.toLowerCase() === "paid" ||
                                value.toLowerCase() === "approved" ||
                                value.toLowerCase() === "present" ||
                                value.toLowerCase() === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : value.toLowerCase() === "pending"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {value}
                            </span>
                          ) : (
                            <span className="text-gray-700">{value}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-5 py-14 text-center"
                    >
                      <FileText
                        size={38}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="font-semibold text-gray-700">
                        No {reportType.toLowerCase()} records found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Add records in the relevant module and refresh this
                        report.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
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
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-3 ${styles[color]}`}>{icon}</div>
      </div>
      <h2 className="mt-3 text-2xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}

function CheckCircleIcon() {
  return <CalendarCheck size={21} />;
}
