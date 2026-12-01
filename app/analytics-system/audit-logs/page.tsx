"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Search,
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  Download,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";

type AuditLog = {
  id: string;
  user: string;
  role: string;
  action: string;
  module: string;
  description: string;
  date: string;
  status: "Success" | "Failed";
};

const ACTIONS = [
  "All Actions",
  "Create",
  "Update",
  "Delete",
  "Approve",
  "Reject",
  "Login",
  "Logout",
];

const MODULES = [
  "All Modules",
  "Employees",
  "Attendance",
  "Leave Management",
  "Payroll",
  "Announcements",
  "User & Roles",
  "Settings",
];

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("All Actions");
  const [moduleFilter, setModuleFilter] = useState("All Modules");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("auditLogs");

      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setLogs(parsed);
        }
      }
    } catch {
      setLogs([]);
    }

    setLoaded(true);
  }, []);

  const saveLogs = (updatedLogs: AuditLog[]) => {
    setLogs(updatedLogs);
    localStorage.setItem("auditLogs", JSON.stringify(updatedLogs));
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        log.user.toLowerCase().includes(searchText) ||
        log.action.toLowerCase().includes(searchText) ||
        log.module.toLowerCase().includes(searchText) ||
        log.description.toLowerCase().includes(searchText);

      const matchesAction =
        actionFilter === "All Actions" || log.action === actionFilter;

      const matchesModule =
        moduleFilter === "All Modules" || log.module === moduleFilter;

      const matchesStatus =
        statusFilter === "All Status" || log.status === statusFilter;

      return matchesSearch && matchesAction && matchesModule && matchesStatus;
    });
  }, [logs, search, actionFilter, moduleFilter, statusFilter]);

  const successCount = logs.filter((log) => log.status === "Success").length;

  const failedCount = logs.filter((log) => log.status === "Failed").length;

  const todayCount = logs.filter((log) => {
    const today = new Date().toDateString();
    return new Date(log.date).toDateString() === today;
  }).length;

  const handleAddTestLog = () => {
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}`,
      user: "Admin",
      role: "Administrator",
      action: "Create",
      module: "Employees",
      description: "Test audit log created manually.",
      date: new Date().toISOString(),
      status: "Success",
    };

    saveLogs([newLog, ...logs]);
  };

  const handleClearLogs = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all audit logs?",
    );

    if (!confirmed) return;

    saveLogs([]);
  };

  const handleExport = () => {
    if (filteredLogs.length === 0) {
      alert("No audit logs available to export.");
      return;
    }

    const headers = [
      "ID",
      "User",
      "Role",
      "Action",
      "Module",
      "Description",
      "Date",
      "Status",
    ];

    const rows = filteredLogs.map((log) =>
      [
        log.id,
        log.user,
        log.role,
        log.action,
        log.module,
        log.description,
        new Date(log.date).toLocaleString(),
        log.status,
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(","),
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "audit-logs.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const actionIcon = (action: string) => {
    switch (action) {
      case "Create":
        return <Plus size={16} />;
      case "Update":
        return <Pencil size={16} />;
      case "Delete":
        return <Trash2 size={16} />;
      case "Approve":
        return <CheckCircle size={16} />;
      case "Reject":
        return <XCircle size={16} />;
      default:
        return <ClipboardList size={16} />;
    }
  };

  const actionColor = (action: string) => {
    switch (action) {
      case "Create":
        return "bg-green-100 text-green-700";
      case "Update":
        return "bg-blue-100 text-blue-700";
      case "Delete":
        return "bg-red-100 text-red-700";
      case "Approve":
        return "bg-emerald-100 text-emerald-700";
      case "Reject":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (!loaded) {
    return (
      <DashboardLayout>
        <div className="p-6 text-gray-500">Loading audit logs...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Audit Logs</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track user activities and system changes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleAddTestLog}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Test Log
            </button>

            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Activities</p>
              <ClipboardList className="text-blue-600" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {logs.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Today's Activities</p>
              <RefreshCw className="text-purple-600" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {todayCount}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Successful</p>
              <CheckCircle className="text-green-600" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {successCount}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Failed Activities</p>
              <XCircle className="text-red-600" size={22} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-red-600">
              {failedCount}
            </h2>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={18}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {ACTIONS.map((action) => (
                <option key={action}>{action}</option>
              ))}
            </select>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {MODULES.map((module) => (
                <option key={module}>{module}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option>All Status</option>
              <option>Success</option>
              <option>Failed</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-800">Activity History</h2>
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredLogs.length} of {logs.length} activities
              </p>
            </div>

            <button
              onClick={handleClearLogs}
              disabled={logs.length === 0}
              className="text-sm font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear All Logs
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Action</th>
                  <th className="px-5 py-4">Module</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Date & Time</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">{log.user}</p>
                      <p className="mt-1 text-xs text-gray-500">{log.role}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${actionColor(
                          log.action,
                        )}`}
                      >
                        {actionIcon(log.action)}
                        {log.action}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-700">{log.module}</td>

                    <td className="max-w-[240px] truncate px-5 py-4 text-gray-600">
                      {log.description}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(log.date).toLocaleString("en-IN")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          log.status === "Success"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <ClipboardList
                        className="mx-auto mb-3 text-gray-300"
                        size={40}
                      />
                      <p className="font-medium text-gray-700">
                        No audit logs found
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Activities will appear here when they are recorded.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Details Modal */}
        {selectedLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b p-5">
                <h2 className="text-lg font-semibold text-gray-800">
                  Activity Details
                </h2>

                <button
                  onClick={() => setSelectedLog(null)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 p-5">
                {[
                  ["Log ID", selectedLog.id],
                  ["User", selectedLog.user],
                  ["Role", selectedLog.role],
                  ["Action", selectedLog.action],
                  ["Module", selectedLog.module],
                  ["Description", selectedLog.description],
                  [
                    "Date & Time",
                    new Date(selectedLog.date).toLocaleString("en-IN"),
                  ],
                  ["Status", selectedLog.status],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-3 gap-3 text-sm">
                    <span className="font-medium text-gray-500">{label}</span>
                    <span className="col-span-2 break-words text-gray-800">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end border-t p-4">
                <button
                  onClick={() => setSelectedLog(null)}
                  className="rounded-lg bg-gray-800 px-5 py-2 text-sm font-medium text-white hover:bg-gray-900"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
    