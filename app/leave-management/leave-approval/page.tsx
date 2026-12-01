"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  CheckCircle,
  XCircle,
  Clock,
  CalendarDays,
  Users,
  Eye,
  Search,
  X,
  AlertTriangle,
  ClipboardCheck,
} from "lucide-react";

interface LeaveRequest {
  id: number;
  employee: string;
  employeeId: string;
  department: string;
  leaveType: "Casual Leave" | "Sick Leave" | "Earned Leave" | "Unpaid Leave";
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

const STORAGE_KEY = "leaveRequests";

type Notice = {
  type: "success" | "error";
  message: string;
};

export default function LeaveApprovalPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Pending");
  const [viewRequest, setViewRequest] = useState<LeaveRequest | null>(null);
  const [confirmRequest, setConfirmRequest] = useState<{
    request: LeaveRequest;
    status: "Approved" | "Rejected";
  } | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Load requests from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved !== null) {
        const parsed = JSON.parse(saved);
        setRequests(Array.isArray(parsed) ? parsed : []);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.error("Unable to load leave requests:", error);
      setRequests([]);
      setNotice({
        type: "error",
        message: "Unable to load leave requests.",
      });
    }

    setLoaded(true);
  }, []);

  // Save updated requests
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    }
  }, [requests, loaded]);

  // Auto-hide notification
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function showSuccess(message: string) {
    setNotice({ type: "success", message });
  }

  function showError(message: string) {
    setNotice({ type: "error", message });
  }

  // Statistics
  const pending = requests.filter((r) => r.status === "Pending").length;
  const approved = requests.filter((r) => r.status === "Approved").length;
  const rejected = requests.filter((r) => r.status === "Rejected").length;

  const filteredRequests = useMemo(() => {
    const query = search.toLowerCase();

    return requests.filter((r) => {
      const matchesSearch =
        r.employee.toLowerCase().includes(query) ||
        r.employeeId.toLowerCase().includes(query) ||
        r.department.toLowerCase().includes(query);

      const matchesFilter = filter === "All" || r.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [requests, search, filter]);

  // Approve / Reject confirmation
  function updateStatus() {
    if (!confirmRequest) return;

    const { request, status } = confirmRequest;

    setRequests((prev) =>
      prev.map((r) => (r.id === request.id ? { ...r, status } : r)),
    );

    setConfirmRequest(null);

    showSuccess(
      status === "Approved"
        ? "Leave request approved successfully!"
        : "Leave request rejected successfully!",
    );
  }

  function formatDate(date: string) {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const statusStyle: Record<LeaveRequest["status"], string> = {
    Pending: "bg-amber-100 text-amber-700",
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* SUCCESS / ERROR TOAST */}
        {notice && (
          <div
            className={`fixed right-5 top-5 z-[200] flex w-full max-w-sm items-center gap-3 rounded-xl border bg-white p-4 shadow-xl ${
              notice.type === "success" ? "border-green-100" : "border-red-100"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle size={24} className="shrink-0 text-green-600" />
            ) : (
              <AlertTriangle size={24} className="shrink-0 text-red-600" />
            )}

            <p className="flex-1 text-sm font-medium text-slate-700">
              {notice.message}
            </p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Leave Approval</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review employee leave requests and approve or reject applications.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Requests"
            value={requests.length}
            icon={<Users />}
            color="blue"
          />
          <StatCard
            title="Pending Requests"
            value={pending}
            icon={<Clock />}
            color="amber"
          />
          <StatCard
            title="Approved Requests"
            value={approved}
            icon={<CheckCircle />}
            color="green"
          />
          <StatCard
            title="Rejected Requests"
            value={rejected}
            icon={<XCircle />}
            color="red"
          />
        </div>

        {/* REQUEST TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-slate-800">
                Employee Leave Applications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review and manage submitted leave applications.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-60"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Requests</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Employee",
                    "Department",
                    "Leave Type",
                    "From Date",
                    "To Date",
                    "Days",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="px-5 py-4 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {r.employee}
                      </p>
                      <p className="text-xs text-slate-500">{r.employeeId}</p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">{r.department}</td>

                    <td className="px-5 py-4 text-slate-600">{r.leaveType}</td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(r.fromDate)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(r.toDate)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {r.days}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[r.status]}`}
                      >
                        {r.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="View Details"
                          onClick={() => setViewRequest(r)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        {r.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              title="Approve"
                              onClick={() =>
                                setConfirmRequest({
                                  request: r,
                                  status: "Approved",
                                })
                              }
                              className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                            >
                              <CheckCircle size={17} />
                            </button>

                            <button
                              type="button"
                              title="Reject"
                              onClick={() =>
                                setConfirmRequest({
                                  request: r,
                                  status: "Rejected",
                                })
                              }
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center">
                      <ClipboardCheck
                        size={38}
                        className="mx-auto mb-3 text-slate-300"
                      />
                      <p className="font-semibold text-slate-600">
                        No leave requests found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Employee leave applications will appear here.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredRequests.length} of {requests.length} requests
          </div>
        </div>

        {/* VIEW DETAILS MODAL */}
        {viewRequest && (
          <Modal
            title="Leave Request Details"
            onClose={() => setViewRequest(null)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Employee Name" value={viewRequest.employee} />
              <Detail label="Employee ID" value={viewRequest.employeeId} />
              <Detail label="Department" value={viewRequest.department} />
              <Detail label="Leave Type" value={viewRequest.leaveType} />
              <Detail
                label="From Date"
                value={formatDate(viewRequest.fromDate)}
              />
              <Detail label="To Date" value={formatDate(viewRequest.toDate)} />
              <Detail label="Total Days" value={String(viewRequest.days)} />
              <Detail label="Status" value={viewRequest.status} />

              <div className="sm:col-span-2">
                <Detail label="Reason" value={viewRequest.reason || "-"} />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewRequest(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
          </Modal>
        )}

        {/* APPROVE / REJECT CONFIRMATION */}
        {confirmRequest && (
          <Modal
            title={
              confirmRequest.status === "Approved"
                ? "Approve Leave Request?"
                : "Reject Leave Request?"
            }
            onClose={() => setConfirmRequest(null)}
          >
            <div className="flex items-start gap-3">
              <div
                className={`rounded-full p-3 ${
                  confirmRequest.status === "Approved"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {confirmRequest.status === "Approved" ? (
                  <CheckCircle size={22} />
                ) : (
                  <AlertTriangle size={22} />
                )}
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  {confirmRequest.status === "Approved"
                    ? "Are you sure you want to approve this leave?"
                    : "Are you sure you want to reject this leave?"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Employee: <strong>{confirmRequest.request.employee}</strong>
                </p>
                <p className="text-sm text-slate-500">
                  Leave Type: {confirmRequest.request.leaveType}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmRequest(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={updateStatus}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white ${
                  confirmRequest.status === "Approved"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {confirmRequest.status === "Approved"
                  ? "Yes, Approve"
                  : "Yes, Reject"}
              </button>
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
}

// STAT CARD
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  const styles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-800">{value}</h3>
      </div>
      <div className={`rounded-xl p-3 ${styles[color]}`}>{icon}</div>
    </div>
  );
}

// MODAL
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// DETAIL
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}
