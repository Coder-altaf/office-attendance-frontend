"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Users,
  UserRound,
  Briefcase,
  CalendarDays,
  ClipboardCheck,
  CheckCircle,
  Clock,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  AlertCircle,
  UserMinus,
  FileText,
  Laptop,
  ShieldCheck,
  Wallet,
  MessageSquare,
} from "lucide-react";

type Employee = {
  id: string;
  name?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
  status?: string;
  manager?: string;
  employmentType?: string;
  workLocation?: string;
  probationPeriod?: string;
  [key: string]: any;
};

type ChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

type OffboardingRecord = {
  id: string;
  employeeId: string;
  reason: string;
  lastWorkingDate: string;
  noticePeriod: string;
  rehireEligible: string;
  exitFeedback: string;
  remarks: string;
  checklist: ChecklistItem[];
  createdAt: string;
};

const defaultChecklist: ChecklistItem[] = [
  {
    id: "resignation",
    label: "Resignation / Termination Formalities",
    completed: false,
  },
  {
    id: "manager",
    label: "Manager Clearance",
    completed: false,
  },
  {
    id: "laptop",
    label: "Laptop / Computer Return",
    completed: false,
  },
  {
    id: "assets",
    label: "Company Assets and ID Card Return",
    completed: false,
  },
  {
    id: "access",
    label: "Email and System Access Revocation",
    completed: false,
  },
  {
    id: "finance",
    label: "Full and Final Settlement",
    completed: false,
  },
  {
    id: "documents",
    label: "Experience / Relieving Letter",
    completed: false,
  },
  {
    id: "interview",
    label: "Exit Interview Completed",
    completed: false,
  },
];

export default function OffboardingPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<OffboardingRecord[]>([]);

  const [employeesLoaded, setEmployeesLoaded] = useState(false);
  const [recordsLoaded, setRecordsLoaded] = useState(false);

  const [selectedId, setSelectedId] = useState("");
  const [reason, setReason] = useState("Resignation");
  const [lastWorkingDate, setLastWorkingDate] = useState("");
  const [noticePeriod, setNoticePeriod] = useState("30 Days");
  const [rehireEligible, setRehireEligible] = useState("Yes");
  const [exitFeedback, setExitFeedback] = useState("");
  const [remarks, setRemarks] = useState("");

  const [checklist, setChecklist] = useState<ChecklistItem[]>(
    defaultChecklist.map((item) => ({ ...item })),
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Load existing employees
  useEffect(() => {
    try {
      const savedEmployees = localStorage.getItem("employees");

      if (savedEmployees) {
        const parsed = JSON.parse(savedEmployees);
        setEmployees(Array.isArray(parsed) ? parsed : []);
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error("Employee loading error:", error);
      setEmployees([]);
    } finally {
      setEmployeesLoaded(true);
    }
  }, []);

  // Load offboarding records
  useEffect(() => {
    try {
      const savedRecords = localStorage.getItem("offboardingRecords");

      if (savedRecords) {
        const parsed = JSON.parse(savedRecords);
        setRecords(Array.isArray(parsed) ? parsed : []);
      } else {
        setRecords([]);
      }
    } catch (error) {
      console.error("Offboarding loading error:", error);
      setRecords([]);
    } finally {
      setRecordsLoaded(true);
    }
  }, []);

  // Save records
  useEffect(() => {
    if (!recordsLoaded) return;

    try {
      localStorage.setItem("offboardingRecords", JSON.stringify(records));
    } catch (error) {
      console.error("Offboarding storage error:", error);
    }
  }, [records, recordsLoaded]);

  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedId,
  );

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const getEmployeeName = (employee: Employee) => {
    return (
      employee.name ||
      `${employee.firstName || ""} ${employee.middleName || ""} ${employee.lastName || ""}`
        .replace(/\s+/g, " ")
        .trim() ||
      employee.id
    );
  };

  const getProgress = (items: ChecklistItem[]) => {
    if (!items.length) return 0;

    return Math.round(
      (items.filter((item) => item.completed).length / items.length) * 100,
    );
  };

  const getStatus = (items: ChecklistItem[]) => {
    const completed = items.filter((item) => item.completed).length;

    if (completed === items.length) return "Completed";
    if (completed > 0) return "In Progress";

    return "Pending";
  };

  const formatDate = (date?: string) => {
    if (!date) return "-";

    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN");
  };

  // Select employee
  const handleEmployeeSelect = (id: string) => {
    setSelectedId(id);

    const existingRecord = records.find((record) => record.employeeId === id);

    if (existingRecord) {
      setReason(existingRecord.reason);
      setLastWorkingDate(existingRecord.lastWorkingDate);
      setNoticePeriod(existingRecord.noticePeriod);
      setRehireEligible(existingRecord.rehireEligible);
      setExitFeedback(existingRecord.exitFeedback);
      setRemarks(existingRecord.remarks);
      setChecklist(existingRecord.checklist.map((item) => ({ ...item })));
      setEditingId(existingRecord.id);
    } else {
      setReason("Resignation");
      setLastWorkingDate("");
      setNoticePeriod("30 Days");
      setRehireEligible("Yes");
      setExitFeedback("");
      setRemarks("");
      setChecklist(defaultChecklist.map((item) => ({ ...item })));
      setEditingId(null);
    }
  };

  // Checklist change
  const handleChecklistChange = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  // Save Offboarding
  const handleSave = () => {
    if (!selectedEmployee) {
      showToast("error", "Please select an employee.");
      return;
    }

    if (!lastWorkingDate) {
      showToast("error", "Please select the last working date.");
      return;
    }

    if (
      selectedEmployee.joiningDate &&
      lastWorkingDate < selectedEmployee.joiningDate
    ) {
      showToast("error", "Last working date cannot be before joining date.");
      return;
    }

    const existingRecord = records.find(
      (record) => record.employeeId === selectedId,
    );

    const newRecord: OffboardingRecord = {
      id: existingRecord?.id || `OFF-${Date.now()}`,
      employeeId: selectedId,
      reason,
      lastWorkingDate,
      noticePeriod,
      rehireEligible,
      exitFeedback,
      remarks,
      checklist: checklist.map((item) => ({ ...item })),
      createdAt: existingRecord?.createdAt || new Date().toISOString(),
    };

    const updatedRecords = existingRecord
      ? records.map((record) =>
          record.employeeId === selectedId ? newRecord : record,
        )
      : [newRecord, ...records];

    try {
      localStorage.setItem(
        "offboardingRecords",
        JSON.stringify(updatedRecords),
      );

      setRecords(updatedRecords);
      setEditingId(newRecord.id);

      showToast(
        "success",
        existingRecord
          ? "Offboarding updated successfully!"
          : "Offboarding record created successfully!",
      );
    } catch (error) {
      console.error("Offboarding save error:", error);
      showToast("error", "Unable to save offboarding record.");
    }
  };

  // Edit record
  const handleEdit = (record: OffboardingRecord) => {
    setSelectedId(record.employeeId);
    setReason(record.reason);
    setLastWorkingDate(record.lastWorkingDate);
    setNoticePeriod(record.noticePeriod);
    setRehireEligible(record.rehireEligible);
    setExitFeedback(record.exitFeedback);
    setRemarks(record.remarks);
    setChecklist(record.checklist.map((item) => ({ ...item })));
    setEditingId(record.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete record
  const handleDelete = () => {
    if (!deleteId) return;

    const updatedRecords = records.filter((record) => record.id !== deleteId);

    try {
      localStorage.setItem(
        "offboardingRecords",
        JSON.stringify(updatedRecords),
      );

      setRecords(updatedRecords);

      if (editingId === deleteId) {
        resetForm();
      }

      setDeleteId(null);
      showToast("success", "Offboarding record deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      showToast("error", "Unable to delete offboarding record.");
    }
  };

  // Reset form
  const resetForm = () => {
    setSelectedId("");
    setReason("Resignation");
    setLastWorkingDate("");
    setNoticePeriod("30 Days");
    setRehireEligible("Yes");
    setExitFeedback("");
    setRemarks("");
    setChecklist(defaultChecklist.map((item) => ({ ...item })));
    setEditingId(null);
  };

  // Search and filters
  const filteredRecords = records.filter((record) => {
    const employee = employees.find((item) => item.id === record.employeeId);

    const employeeName = employee ? getEmployeeName(employee) : "";

    const matchesSearch =
      employeeName.toLowerCase().includes(search.toLowerCase()) ||
      record.employeeId.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || getStatus(record.checklist) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = records.filter(
    (record) => getStatus(record.checklist) === "Pending",
  ).length;

  const progressCount = records.filter(
    (record) => getStatus(record.checklist) === "In Progress",
  ).length;

  const completedCount = records.filter(
    (record) => getStatus(record.checklist) === "Completed",
  ).length;

  const completedTasks = checklist.filter((item) => item.completed).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed right-5 top-5 z-[200] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-xl border bg-white p-4 shadow-xl ${
              toast.type === "success" ? "border-green-200" : "border-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle size={22} className="shrink-0 text-green-600" />
            ) : (
              <AlertCircle size={22} className="shrink-0 text-red-600" />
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

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
              <span>HR Management</span>
              <span>/</span>
              <span className="font-semibold text-blue-600">Offboarding</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Employee Offboarding
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage employee exit formalities and clearance process.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
            <Users size={17} className="mr-2 inline text-blue-600" />
            {employees.length} Employees
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Offboarding"
            value={records.length}
            icon={Users}
            color="blue"
          />

          <StatCard
            title="Pending"
            value={pendingCount}
            icon={Clock}
            color="orange"
          />

          <StatCard
            title="In Progress"
            value={progressCount}
            icon={Briefcase}
            color="purple"
          />

          <StatCard
            title="Completed"
            value={completedCount}
            icon={CheckCircle}
            color="green"
          />
        </div>

        {/* Employee Selection */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <UserMinus size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Select Existing Employee
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Employee information will be loaded from People Management.
              </p>
            </div>
          </div>

          <div className="p-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Employee <span className="text-red-500">*</span>
            </label>

            <select
              value={selectedId}
              onChange={(e) => handleEmployeeSelect(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.id} - {getEmployeeName(employee)}
                </option>
              ))}
            </select>

            {employeesLoaded && employees.length === 0 && (
              <p className="mt-2 text-xs text-red-500">
                No employees found. Please add an employee first.
              </p>
            )}
          </div>
        </section>

        {/* Employee Details */}
        {selectedEmployee && (
          <>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600">
                  {selectedEmployee.photo ? (
                    <img
                      src={selectedEmployee.photo}
                      alt={getEmployeeName(selectedEmployee)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={26} />
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    {getEmployeeName(selectedEmployee)}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedEmployee.id} ·{" "}
                    {selectedEmployee.designation || "-"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Employee ID" value={selectedEmployee.id} />
                <Info
                  label="Employee Name"
                  value={getEmployeeName(selectedEmployee)}
                />
                <Info label="Email" value={selectedEmployee.email} />
                <Info label="Phone" value={selectedEmployee.phone} />
                <Info label="Department" value={selectedEmployee.department} />
                <Info
                  label="Designation"
                  value={selectedEmployee.designation}
                />
                <Info
                  label="Joining Date"
                  value={formatDate(selectedEmployee.joiningDate)}
                />
                <Info
                  label="Reporting Manager"
                  value={selectedEmployee.manager}
                />
                <Info
                  label="Employment Type"
                  value={selectedEmployee.employmentType}
                />
                <Info
                  label="Work Location"
                  value={selectedEmployee.workLocation}
                />
                <Info
                  label="Current Employee Status"
                  value={selectedEmployee.status}
                />
              </div>
            </section>

            {/* Exit Details */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Employee Exit Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Record employee separation information.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Exit Reason" required>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="input-style"
                  >
                    <option>Resignation</option>
                    <option>Termination</option>
                    <option>Retirement</option>
                    <option>Contract End</option>
                    <option>Other</option>
                  </select>
                </Field>

                <Field label="Last Working Date" required>
                  <input
                    type="date"
                    required
                    min={selectedEmployee.joiningDate || undefined}
                    value={lastWorkingDate}
                    onChange={(e) => setLastWorkingDate(e.target.value)}
                    className="input-style"
                  />
                </Field>

                <Field label="Notice Period">
                  <select
                    value={noticePeriod}
                    onChange={(e) => setNoticePeriod(e.target.value)}
                    className="input-style"
                  >
                    <option>Immediate</option>
                    <option>15 Days</option>
                    <option>30 Days</option>
                    <option>45 Days</option>
                    <option>60 Days</option>
                    <option>90 Days</option>
                    <option>Waived</option>
                  </select>
                </Field>

                <Field label="Eligible for Rehire?">
                  <select
                    value={rehireEligible}
                    onChange={(e) => setRehireEligible(e.target.value)}
                    className="input-style"
                  >
                    <option>Yes</option>
                    <option>No</option>
                    <option>Under Review</option>
                  </select>
                </Field>

                <Field label="Exit Interview Feedback">
                  <select
                    value={exitFeedback}
                    onChange={(e) => setExitFeedback(e.target.value)}
                    className="input-style"
                  >
                    <option value="">Select Feedback</option>
                    <option>Positive</option>
                    <option>Neutral</option>
                    <option>Negative</option>
                    <option>Not Conducted</option>
                  </select>
                </Field>

                <Field label="Additional Remarks">
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={2}
                    placeholder="Enter exit remarks..."
                    className="input-style resize-none"
                  />
                </Field>
              </div>
            </section>

            {/* Clearance Checklist */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <ClipboardCheck size={22} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Exit Clearance Checklist
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Complete all exit formalities before closing offboarding.
                    </p>
                  </div>
                </div>

                <span className="text-sm font-bold text-blue-600">
                  {completedTasks}/{checklist.length} Completed
                </span>
              </div>

              <div className="p-5">
                <div className="mb-5 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{
                      width: `${getProgress(checklist)}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {checklist.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleChecklistChange(item.id)}
                        className="h-4 w-4 accent-blue-600"
                      />

                      <span
                        className={`flex-1 text-sm ${
                          item.completed
                            ? "font-medium text-green-700 line-through"
                            : "text-slate-700"
                        }`}
                      >
                        {item.label}
                      </span>

                      {item.completed && (
                        <CheckCircle size={17} className="text-green-600" />
                      )}
                    </label>
                  ))}
                </div>

                <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-slate-500">
                      Current Offboarding Status
                    </p>

                    <div className="mt-2">
                      <StatusBadge status={getStatus(checklist)} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <X size={17} />
                      Reset
                    </button>

                    <button
                      type="button"
                      onClick={handleSave}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                    >
                      <Save size={17} />
                      {selectedEmployee &&
                      records.some((record) => record.employeeId === selectedId)
                        ? "Update Offboarding"
                        : "Save Offboarding"}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Offboarding Records */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Offboarding Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track employee exits and clearance progress.
              </p>
            </div>

            <span className="text-sm font-semibold text-blue-600">
              {filteredRecords.length} Records
            </span>
          </div>

          {/* Search and Filter */}
          <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee name or ID..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Exit Reason</th>
                  <th className="px-5 py-4">Last Working Date</th>
                  <th className="px-5 py-4">Progress</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => {
                  const employee = employees.find(
                    (item) => item.id === record.employeeId,
                  );

                  const progress = getProgress(record.checklist);
                  const status = getStatus(record.checklist);

                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {employee
                            ? getEmployeeName(employee)
                            : "Employee not found"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {record.employeeId}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {record.reason}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(record.lastWorkingDate)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="w-32">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-slate-700">
                              {progress}%
                            </span>

                            <span className="text-slate-400">
                              {
                                record.checklist.filter(
                                  (item) => item.completed,
                                ).length
                              }
                              /{record.checklist.length}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Edit Offboarding"
                            onClick={() => handleEdit(record)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete Offboarding"
                            onClick={() => setDeleteId(record.id)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center">
                      <FileText
                        size={35}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="font-semibold text-slate-600">
                        {recordsLoaded
                          ? "No offboarding records found"
                          : "Loading records..."}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Select an employee to start the offboarding process.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Delete Confirmation */}
        {deleteId && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Trash2 size={25} />
              </div>

              <h3 className="mt-4 text-center text-lg font-bold text-slate-900">
                Delete Offboarding?
              </h3>

              <p className="mt-2 text-center text-sm text-slate-500">
                Are you sure you want to delete this offboarding record?
                Employee details will not be deleted.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteId(null)}
                  className="w-1/2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-1/2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Reusable field
function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}
    </div>
  );
}

// Employee information
function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "-"}
      </p>
    </div>
  );
}

// Statistics card
function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ size?: number }>;
  color: "blue" | "orange" | "purple" | "green";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

// Status badge
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-orange-100 text-orange-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Completed: "bg-green-100 text-green-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}
