"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  FileText,
  Search,
  Download,
  Eye,
  ShieldCheck,
  Clock,
  XCircle,
  Users,
  CheckCircle,
  X,
} from "lucide-react";

type UploadedDocument = {
  name?: string;
  fileName: string;
  fileType: string;
  fileData: string;
  uploadedAt?: string;
};

type Employee = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
  documents?: Record<string, UploadedDocument | null>;
};

type DocumentStatus = "Pending" | "Verified" | "Rejected";

type DocumentItem = UploadedDocument & {
  key: string;
};

const documentLabels: Record<string, string> = {
  resume: "Resume / CV",
  aadhaar: "Aadhaar Card",
  pan: "PAN Card",
  education: "Educational Certificate",
  experience: "Experience Letter",
};

export default function EmployeeDocumentsPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [statuses, setStatuses] = useState<Record<string, DocumentStatus>>({});

  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(
    null,
  );

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Load employees and statuses
  useEffect(() => {
    try {
      const savedEmployees = JSON.parse(
        localStorage.getItem("employees") || "[]",
      );

      const savedStatuses = JSON.parse(
        localStorage.getItem("employeeDocumentStatuses") || "{}",
      );

      if (Array.isArray(savedEmployees)) {
        setEmployees(savedEmployees);

        // Find the latest employee who has uploaded documents
        const employeeWithDocuments = [...savedEmployees]
          .reverse()
          .find((employee: Employee) =>
            Object.values(employee.documents || {}).some(
              (document) =>
                document &&
                typeof document.fileData === "string" &&
                document.fileData.length > 0,
            ),
          );

        // If no employee has documents, select the latest employee
        const defaultEmployee =
          employeeWithDocuments || savedEmployees[savedEmployees.length - 1];

        if (defaultEmployee?.id) {
          setSelectedEmployeeId(defaultEmployee.id);
        }
      }

      if (
        savedStatuses &&
        typeof savedStatuses === "object" &&
        !Array.isArray(savedStatuses)
      ) {
        setStatuses(savedStatuses);
      }
    } catch (error) {
      console.error("Unable to load employee documents:", error);
      setToast({
        message: "Unable to load employee data.",
        type: "error",
      });
    }
  }, []);

  // Toast notification
  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Selected employee
  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedEmployeeId,
  );

  // Get documents of selected employee
  const documents: DocumentItem[] = useMemo(() => {
    if (!selectedEmployee?.documents) return [];

    return Object.entries(selectedEmployee.documents)
      .filter(
        ([, document]) =>
          document &&
          typeof document.fileData === "string" &&
          document.fileData.length > 0 &&
          typeof document.fileName === "string",
      )
      .map(([key, document]) => ({
        ...(document as UploadedDocument),
        key,
      }));
  }, [selectedEmployee]);

  // Get document status
  const getStatus = (key: string): DocumentStatus => {
    return statuses[`${selectedEmployeeId}_${key}`] || "Pending";
  };

  // Document statistics
  const verifiedCount = documents.filter(
    (doc) => getStatus(doc.key) === "Verified",
  ).length;

  const pendingCount = documents.filter(
    (doc) => getStatus(doc.key) === "Pending",
  ).length;

  const rejectedCount = documents.filter(
    (doc) => getStatus(doc.key) === "Rejected",
  ).length;

  // Search and filter
  const filteredDocuments = documents.filter((doc) => {
    const label = documentLabels[doc.key] || doc.key;

    const matchesSearch =
      doc.fileName.toLowerCase().includes(search.toLowerCase()) ||
      label.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || getStatus(doc.key) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Update document status
  const updateStatus = (documentKey: string, status: DocumentStatus) => {
    if (!selectedEmployeeId) return;

    const recordKey = `${selectedEmployeeId}_${documentKey}`;

    const updatedStatuses = {
      ...statuses,
      [recordKey]: status,
    };

    try {
      localStorage.setItem(
        "employeeDocumentStatuses",
        JSON.stringify(updatedStatuses),
      );

      setStatuses(updatedStatuses);

      showToast(`Document ${status.toLowerCase()} successfully.`);
    } catch (error) {
      console.error("Status update error:", error);
      showToast("Unable to update document status.", "error");
    }
  };

  // Download document
  const downloadDocument = (doc: UploadedDocument) => {
    try {
      if (!doc.fileData) {
        showToast("Document file data is missing.", "error");
        return;
      }

      const link = window.document.createElement("a");

      link.href = doc.fileData;
      link.download = doc.fileName;

      window.document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Download error:", error);
      showToast("Unable to download document.", "error");
    }
  };

  // Status styling
  const statusClass = (status: DocumentStatus) => {
    if (status === "Verified") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Employee Documents
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View, download and verify employee documents.
          </p>
        </div>

        {/* Toast */}
        {toast && (
          <div className="fixed right-5 top-5 z-[100] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            {toast.type === "success" ? (
              <CheckCircle size={22} className="text-green-600" />
            ) : (
              <XCircle size={22} className="text-red-600" />
            )}

            <p className="flex-1 text-sm font-medium text-slate-700">
              {toast.message}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Employee Selection */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Select Employee
          </label>

          <select
            value={selectedEmployeeId}
            onChange={(e) => {
              setSelectedEmployeeId(e.target.value);
              setSearch("");
              setStatusFilter("All");
              setSelectedDocument(null);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 md:max-w-md"
          >
            <option value="">Select Employee</option>

            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} ({employee.id})
              </option>
            ))}
          </select>

          {selectedEmployee && (
            <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <Info label="Employee Name" value={selectedEmployee.name} />

              <Info label="Employee ID" value={selectedEmployee.id} />

              <Info label="Department" value={selectedEmployee.department} />

              <Info label="Designation" value={selectedEmployee.designation} />
            </div>
          )}
        </section>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            title="Total Documents"
            value={documents.length}
            icon={FileText}
            color="blue"
          />

          <Stat
            title="Verified"
            value={verifiedCount}
            icon={ShieldCheck}
            color="green"
          />

          <Stat
            title="Pending"
            value={pendingCount}
            icon={Clock}
            color="amber"
          />

          <Stat
            title="Rejected"
            value={rejectedCount}
            icon={XCircle}
            color="red"
          />
        </div>

        {/* Documents Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Search and Filter */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Uploaded Documents
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Documents from Add Employee form
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search documents..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-56"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Empty States */}
          {employees.length === 0 ? (
            <EmptyState message="No employees found. Please add an employee first." />
          ) : !selectedEmployeeId ? (
            <EmptyState message="Please select an employee first." />
          ) : filteredDocuments.length === 0 ? (
            <EmptyState
              message={
                documents.length === 0
                  ? "No documents uploaded for this employee. Upload documents from the Add Employee page."
                  : "No documents match your search or filter."
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredDocuments.map((doc) => {
                const status = getStatus(doc.key);

                return (
                  <div
                    key={doc.key}
                    className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 lg:flex-row lg:items-center lg:justify-between"
                  >
                    {/* Document Details */}
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <FileText size={25} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-800">
                          {documentLabels[doc.key] || doc.key}
                        </h3>

                        <p className="mt-1 truncate text-sm text-slate-500">
                          {doc.fileName}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Uploaded:{" "}
                          {doc.uploadedAt
                            ? new Date(doc.uploadedAt).toLocaleDateString(
                                "en-IN",
                              )
                            : "Date not available"}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass(status)}`}
                      >
                        {status}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedDocument(doc)}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                      >
                        <Eye size={16} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadDocument(doc)}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        <Download size={16} />
                        Download
                      </button>

                      <button
                        type="button"
                        onClick={() => updateStatus(doc.key, "Verified")}
                        className="rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                      >
                        Verify
                      </button>

                      <button
                        type="button"
                        onClick={() => updateStatus(doc.key, "Rejected")}
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Preview Modal */}
        {selectedDocument && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="font-bold text-slate-900">
                    {documentLabels[selectedDocument.key] ||
                      selectedDocument.key}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedDocument.fileName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDocument(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="max-h-[65vh] overflow-auto bg-slate-100 p-4">
                {selectedDocument.fileType === "application/pdf" ? (
                  <iframe
                    src={selectedDocument.fileData}
                    title={selectedDocument.fileName}
                    className="h-[60vh] w-full rounded-lg bg-white"
                  />
                ) : selectedDocument.fileType.startsWith("image/") ? (
                  <img
                    src={selectedDocument.fileData}
                    alt={selectedDocument.fileName}
                    className="mx-auto max-h-[60vh] max-w-full rounded-lg object-contain"
                  />
                ) : (
                  <p className="p-8 text-center text-slate-500">
                    Preview is not available for this file type. Please download
                    it.
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={() => downloadDocument(selectedDocument)}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Download size={17} />
                  Download Document
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Employee Information
function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}

// Statistics Card
function Stat({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ size?: number }>;
  color: "blue" | "green" | "amber" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">{value}</h3>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

// Empty State
function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="rounded-full bg-slate-100 p-4 text-slate-400">
        <Users size={30} />
      </div>

      <p className="mt-4 text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}
