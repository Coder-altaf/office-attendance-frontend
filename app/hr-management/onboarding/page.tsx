"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Users,
  UserRound,
  Briefcase,
  Wallet,
  Building2,
  FileText,
  Camera,
  CalendarDays,
  CheckCircle,
  Clock,
  ClipboardCheck,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  AlertCircle,
  UserPlus,
} from "lucide-react";

type Employee = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
  status?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  manager?: string;
  employmentType?: string;
  workLocation?: string;
  probationPeriod?: string;
  basicSalary?: string;
  hra?: string;
  allowances?: string;
  bankName?: string;
  accountHolder?: string;
  accountNumber?: string;
  ifsc?: string;
  documents?: {
    resume?: string;
    aadhaar?: string;
    pan?: string;
    education?: string;
    experience?: string;
  };
  photo?: string;
  [key: string]: any;
};

type ChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

type OnboardingRecord = {
  id: string;
  employeeId: string;
  joiningDate: string;
  manager: string;
  probationPeriod: string;
  checklist: ChecklistItem[];
  createdAt: string;
};

const defaultChecklist: ChecklistItem[] = [
  { id: "appointment", label: "Appointment Letter", completed: false },
  { id: "documents", label: "Documents Verification", completed: false },
  { id: "idcard", label: "Employee ID Card Creation", completed: false },
  { id: "email", label: "Official Email Setup", completed: false },
  { id: "laptop", label: "Laptop / System Allocation", completed: false },
  { id: "policy", label: "Company Policy Training", completed: false },
  { id: "orientation", label: "Employee Orientation", completed: false },
  { id: "manager", label: "Reporting Manager Introduction", completed: false },
];

export default function OnboardingPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<OnboardingRecord[]>([]);

  const [selectedId, setSelectedId] = useState("");
  const [checklist, setChecklist] = useState<ChecklistItem[]>(
    defaultChecklist.map((item) => ({ ...item })),
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [employeesLoaded, setEmployeesLoaded] = useState(false);
  const [recordsLoaded, setRecordsLoaded] = useState(false);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Load existing employees from Add Employee page
  useEffect(() => {
    try {
      const saved = localStorage.getItem("employees");

      if (saved) {
        const parsed = JSON.parse(saved);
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

  // Load onboarding records
  useEffect(() => {
    try {
      const saved = localStorage.getItem("onboardingRecords");

      if (saved) {
        const parsed = JSON.parse(saved);
        setRecords(Array.isArray(parsed) ? parsed : []);
      } else {
        setRecords([]);
      }
    } catch (error) {
      console.error("Onboarding loading error:", error);
      setRecords([]);
    } finally {
      setRecordsLoaded(true);
    }
  }, []);

  // Save onboarding records
  useEffect(() => {
    if (!recordsLoaded) return;

    try {
      localStorage.setItem("onboardingRecords", JSON.stringify(records));
    } catch (error) {
      console.error("Onboarding storage error:", error);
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

  const selectedRecord = records.find(
    (record) => record.employeeId === selectedId,
  );

  // Select employee and load their existing onboarding checklist
  const handleEmployeeSelect = (id: string) => {
    setSelectedId(id);

    const existingRecord = records.find((record) => record.employeeId === id);

    if (existingRecord) {
      setChecklist(existingRecord.checklist.map((item) => ({ ...item })));
      setEditingId(existingRecord.id);
    } else {
      setChecklist(defaultChecklist.map((item) => ({ ...item })));
      setEditingId(null);
    }
  };

  // Update checklist
  const handleChecklistChange = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  // Save onboarding
  const handleSave = () => {
    if (!selectedEmployee) {
      showToast("error", "Please select an employee.");
      return;
    }

    if (!selectedEmployee.joiningDate) {
      showToast(
        "error",
        "Joining date is missing in the employee record. Update the employee details first.",
      );
      return;
    }

    const existingRecord = records.find(
      (record) => record.employeeId === selectedId,
    );

    const newRecord: OnboardingRecord = {
      id: existingRecord?.id || `ONB-${Date.now()}`,
      employeeId: selectedId,
      joiningDate: selectedEmployee.joiningDate,
      manager: selectedEmployee.manager || "",
      probationPeriod: selectedEmployee.probationPeriod || "3 Months",
      checklist: checklist.map((item) => ({ ...item })),
      createdAt: existingRecord?.createdAt || new Date().toISOString(),
    };

    const updatedRecords = existingRecord
      ? records.map((record) =>
          record.employeeId === selectedId ? newRecord : record,
        )
      : [newRecord, ...records];

    try {
      localStorage.setItem("onboardingRecords", JSON.stringify(updatedRecords));

      setRecords(updatedRecords);
      setEditingId(newRecord.id);

      showToast(
        "success",
        existingRecord
          ? "Onboarding updated successfully!"
          : "Onboarding created successfully!",
      );
    } catch (error) {
      console.error("Onboarding save error:", error);
      showToast("error", "Unable to save onboarding record.");
    }
  };

  // Edit record
  const handleEdit = (record: OnboardingRecord) => {
    setSelectedId(record.employeeId);
    setChecklist(record.checklist.map((item) => ({ ...item })));
    setEditingId(record.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete record
  const handleDelete = () => {
    if (!deleteId) return;

    const updatedRecords = records.filter((record) => record.id !== deleteId);

    try {
      localStorage.setItem("onboardingRecords", JSON.stringify(updatedRecords));

      setRecords(updatedRecords);

      if (editingId === deleteId) {
        setSelectedId("");
        setEditingId(null);
        setChecklist(defaultChecklist.map((item) => ({ ...item })));
      }

      setDeleteId(null);
      showToast("success", "Onboarding record deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      showToast("error", "Unable to delete onboarding record.");
    }
  };

  // Reset selection
  const handleReset = () => {
    setSelectedId("");
    setEditingId(null);
    setChecklist(defaultChecklist.map((item) => ({ ...item })));
  };

  const filteredRecords = records.filter((record) => {
    const employee = employees.find((item) => item.id === record.employeeId);

    const name = employee ? getEmployeeName(employee) : "";

    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      record.employeeId.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || getStatus(record.checklist) === filterStatus;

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

  const formatDate = (date?: string) => {
    if (!date) return "-";

    const parsed = new Date(date + "T00:00:00");

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN");
  };

  const getDocumentNames = (employee: Employee) => {
    const docs = employee.documents || {};

    return [
      { label: "Resume / CV", value: docs.resume },
      { label: "Aadhaar Card", value: docs.aadhaar },
      { label: "PAN Card", value: docs.pan },
      { label: "Educational Certificates", value: docs.education },
      { label: "Experience Letter", value: docs.experience },
    ];
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Toast */}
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
              <span className="font-semibold text-blue-600">Onboarding</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Employee Onboarding
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage joining formalities for registered employees.
            </p>
          </div>

          <div className="flex gap-2">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600">
              <Users size={17} className="mr-2 inline text-blue-600" />
              {employees.length} Employees
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Onboarding"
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
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <UserPlus size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Select Existing Employee
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Employee details will be loaded automatically from People
                Management.
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Employee <span className="text-red-500">*</span>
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
                    No employees found. Add an employee in People Management
                    first.
                  </p>
                )}
              </div>

              {selectedEmployee && (
                <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div>
                    <p className="text-xs text-blue-600">Selected Employee</p>
                    <p className="mt-1 font-bold text-slate-800">
                      {getEmployeeName(selectedEmployee)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedEmployee.id}
                    </p>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white text-blue-600">
                    {selectedEmployee.photo ? (
                      <img
                        src={selectedEmployee.photo}
                        alt={getEmployeeName(selectedEmployee)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={24} />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Employee Details */}
        {selectedEmployee && (
          <>
            {/* Personal Information */}
            <InfoSection title="Personal Information" icon={UserRound}>
              <div className="mb-5 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-blue-600">
                  {selectedEmployee.photo ? (
                    <img
                      src={selectedEmployee.photo}
                      alt={getEmployeeName(selectedEmployee)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={28} />
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {getEmployeeName(selectedEmployee)}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedEmployee.id}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedEmployee.status || "-"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="First Name" value={selectedEmployee.firstName} />
                <Info label="Middle Name" value={selectedEmployee.middleName} />
                <Info label="Last Name" value={selectedEmployee.lastName} />
                <Info label="Email Address" value={selectedEmployee.email} />
                <Info label="Mobile Number" value={selectedEmployee.phone} />
                <Info label="Gender" value={selectedEmployee.gender} />
                <Info
                  label="Date of Birth"
                  value={formatDate(selectedEmployee.dob)}
                />
                <Info label="Blood Group" value={selectedEmployee.bloodGroup} />
                <Info
                  label="Marital Status"
                  value={selectedEmployee.maritalStatus}
                />
                <Info label="Address" value={selectedEmployee.address} />
                <Info label="City" value={selectedEmployee.city} />
                <Info label="State" value={selectedEmployee.state} />
                <Info label="PIN Code" value={selectedEmployee.pincode} />
              </div>
            </InfoSection>

            {/* Professional Information */}
            <InfoSection title="Professional Information" icon={Briefcase}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Employee ID" value={selectedEmployee.id} />
                <Info label="Department" value={selectedEmployee.department} />
                <Info
                  label="Designation"
                  value={selectedEmployee.designation}
                />
                <Info
                  label="Reporting Manager"
                  value={selectedEmployee.manager}
                />
                <Info
                  label="Joining Date"
                  value={formatDate(selectedEmployee.joiningDate)}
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
                  label="Employment Status"
                  value={selectedEmployee.status}
                />
                <Info
                  label="Probation Period"
                  value={selectedEmployee.probationPeriod}
                />
              </div>
            </InfoSection>

            {/* Salary Information */}
            <InfoSection title="Salary Information" icon={Wallet}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Info
                  label="Basic Salary"
                  value={
                    selectedEmployee.basicSalary
                      ? `₹ ${selectedEmployee.basicSalary}`
                      : ""
                  }
                />
                <Info
                  label="HRA"
                  value={
                    selectedEmployee.hra ? `₹ ${selectedEmployee.hra}` : ""
                  }
                />
                <Info
                  label="Other Allowances"
                  value={
                    selectedEmployee.allowances
                      ? `₹ ${selectedEmployee.allowances}`
                      : ""
                  }
                />
                <Info
                  label="Total Monthly Salary"
                  value={
                    selectedEmployee.basicSalary ||
                    selectedEmployee.hra ||
                    selectedEmployee.allowances
                      ? `₹ ${
                          Number(selectedEmployee.basicSalary || 0) +
                          Number(selectedEmployee.hra || 0) +
                          Number(selectedEmployee.allowances || 0)
                        }`
                      : ""
                  }
                />
              </div>
            </InfoSection>

            {/* Bank Information */}
            <InfoSection title="Bank Information" icon={Building2}>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Info label="Bank Name" value={selectedEmployee.bankName} />
                <Info
                  label="Account Holder"
                  value={selectedEmployee.accountHolder}
                />
                <Info
                  label="Account Number"
                  value={
                    selectedEmployee.accountNumber
                      ? `••••${selectedEmployee.accountNumber.slice(-4)}`
                      : ""
                  }
                />
                <Info label="IFSC Code" value={selectedEmployee.ifsc} />
              </div>
            </InfoSection>

            {/* Documents */}
            <InfoSection title="Employee Documents" icon={FileText}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {getDocumentNames(selectedEmployee).map((doc) => (
                  <div
                    key={doc.label}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700">
                        {doc.label}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {doc.value || "Not uploaded"}
                      </p>
                    </div>

                    {doc.value ? (
                      <CheckCircle
                        size={17}
                        className="ml-auto shrink-0 text-green-600"
                      />
                    ) : (
                      <Clock
                        size={17}
                        className="ml-auto shrink-0 text-orange-500"
                      />
                    )}
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Document names are displayed from the employee record. Actual
                file uploads are not stored by the current demo form.
              </p>
            </InfoSection>

            {/* Onboarding Checklist */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <ClipboardCheck size={22} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Joining Formalities Checklist
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Mark tasks as they are completed.
                    </p>
                  </div>
                </div>

                <div className="text-sm font-bold text-blue-600">
                  {completedTasks}/{checklist.length} Completed
                </div>
              </div>

              <div className="p-5">
                <div className="mb-5 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${getProgress(checklist)}%` }}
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
                      Current Onboarding Status
                    </p>
                    <div className="mt-2">
                      <StatusBadge status={getStatus(checklist)} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleReset}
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
                      {selectedRecord ? "Update Onboarding" : "Save Onboarding"}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Onboarding Records */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Onboarding Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage all employee onboarding records.
              </p>
            </div>

            <span className="text-sm font-semibold text-blue-600">
              {filteredRecords.length} Records
            </span>
          </div>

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
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Joining Date</th>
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
                    <tr key={record.id} className="hover:bg-slate-50">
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
                        {employee?.department || "-"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(record.joiningDate)}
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
                            title="Edit Onboarding"
                            onClick={() => handleEdit(record)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete Onboarding"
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
                          ? "No onboarding records found"
                          : "Loading onboarding records..."}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Select an employee and save their onboarding checklist.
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
                Delete Onboarding?
              </h3>

              <p className="mt-2 text-center text-sm text-slate-500">
                Are you sure you want to delete this onboarding record? Employee
                details will not be deleted.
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

// Reusable information section
function InfoSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={22} />
        </div>

        <h2 className="font-bold text-slate-900">{title}</h2>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

// Information field
function Info({ label, value }: { label: string; value?: string | number }) {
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
