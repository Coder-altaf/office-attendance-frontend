"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  ArrowLeft,
  User,
  Briefcase,
  Wallet,
  Building2,
  FileText,
  Upload,
  Save,
  X,
  Camera,
  CheckCircle,
} from "lucide-react";

type UploadedDocument = {
  name: string;
  fileName: string;
  fileType: string;
  fileData: string;
  uploadedAt: string;
};

const documentFields = [
  { name: "resume", label: "Resume / CV" },
  { name: "aadhaar", label: "Aadhaar Card" },
  { name: "pan", label: "PAN Card" },
  { name: "education", label: "Educational Certificates" },
  { name: "experience", label: "Experience Letter" },
] as const;

type DocumentKey = (typeof documentFields)[number]["name"];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export default function AddEmployeePage() {
  const router = useRouter();

  const [photo, setPhoto] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",
    bloodGroup: "",
    maritalStatus: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    employeeId: "",
    department: "",
    designation: "",
    manager: "",
    joiningDate: "",
    employmentType: "Full-time",
    workLocation: "",
    status: "Active",
    probationPeriod: "3 Months",
    basicSalary: "",
    hra: "",
    allowances: "",
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    ifsc: "",
  });

  const [documents, setDocuments] = useState<
    Record<DocumentKey, UploadedDocument | null>
  >({
    resume: null,
    aadhaar: null,
    pan: null,
    education: null,
    experience: null,
  });

  // Handle form fields
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSubmitted(false);
  };

  // Convert file into Base64
  const readFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(String(reader.result || ""));
      };

      reader.onerror = () => {
        reject(new Error("File reading failed."));
      };

      reader.readAsDataURL(file);
    });

  // Handle profile photo
  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Photo must be JPG, PNG or WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Photo size must be below 2 MB.");
      e.target.value = "";
      return;
    }

    try {
      const fileData = await readFile(file);
      setPhoto(fileData);
    } catch {
      alert("Unable to read photo. Please try again.");
    }
  };

  // Handle employee documents
  const handleDocument = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const fieldName = e.target.name as DocumentKey;

    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      alert("Only PDF, JPG and PNG documents are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Each document must be below 2 MB.");
      e.target.value = "";
      return;
    }

    try {
      const fileData = await readFile(file);

      setDocuments((prev) => ({
        ...prev,
        [fieldName]: {
          name: fieldName,
          fileName: file.name,
          fileType: file.type,
          fileData,
          uploadedAt: new Date().toISOString(),
        },
      }));

      setSubmitted(false);
    } catch {
      alert("Unable to read document. Please try again.");
      e.target.value = "";
    }
  };

  // Save employee
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    const employeeId = form.employeeId.trim();

    if (!employeeId) {
      alert("Please enter Employee ID.");
      return;
    }

    setSaving(true);

    try {
      const existingEmployees = JSON.parse(
        localStorage.getItem("employees") || "[]",
      );

      if (!Array.isArray(existingEmployees)) {
        throw new Error("Invalid employee records.");
      }

      // Check duplicate Employee ID
      const duplicate = existingEmployees.some(
        (employee: { id?: string }) =>
          employee.id?.toLowerCase() === employeeId.toLowerCase(),
      );

      if (duplicate) {
        alert("This Employee ID already exists.");
        setSaving(false);
        return;
      }

      const employee = {
        ...form,

        id: employeeId,

        name: `${form.firstName} ${form.middleName} ${form.lastName}`
          .replace(/\s+/g, " ")
          .trim(),

        email: form.email.trim(),
        phone: form.phone.trim(),

        documents,
        photo,

        createdAt: new Date().toISOString(),
      };

      // Save employee and documents together
      const updatedEmployees = [...existingEmployees, employee];

      localStorage.setItem("employees", JSON.stringify(updatedEmployees));

      // Verify saved record
      const savedData = JSON.parse(localStorage.getItem("employees") || "[]");

      const employeeSaved = savedData.some(
        (item: { id?: string }) => item.id === employeeId,
      );

      if (!employeeSaved) {
        throw new Error("Employee save verification failed.");
      }

      setSubmitted(true);

      window.setTimeout(() => {
        router.push("/people-management/employees");
      }, 800);
    } catch (error) {
      console.error("Employee Save Error:", error);

      alert(
        "Unable to save employee. Browser storage may be full. Try smaller files.",
      );

      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
              <Link href="/people-management/employees">People Management</Link>

              <span>/</span>

              <span className="font-semibold text-blue-600">Add Employee</span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Add New Employee
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Register a new employee in your organization.
            </p>
          </div>

          <Link
            href="/people-management/employees"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            Back to Employees
          </Link>
        </div>

        {/* Success Message */}
        {submitted && (
          <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={20} />
            Employee saved successfully. Redirecting...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* PERSONAL INFORMATION */}
          <FormSection
            title="Personal Information"
            description="Basic personal and contact details."
            icon={User}
          >
            {/* Profile Photo */}
            <div className="mb-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 sm:flex-row">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-blue-600">
                {photo ? (
                  <img
                    src={photo}
                    alt="Employee"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera size={30} />
                )}
              </div>

              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-slate-800">
                  Employee Profile Photo
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG or WEBP. Maximum 2 MB.
                </p>

                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                  <Upload size={15} />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handlePhoto}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <Field label="First Name" required>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                  placeholder="Enter first name"
                  className={inputClass}
                />
              </Field>

              <Field label="Middle Name">
                <input
                  name="middleName"
                  value={form.middleName}
                  onChange={handleChange}
                  placeholder="Enter middle name"
                  className={inputClass}
                />
              </Field>

              <Field label="Last Name" required>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                  placeholder="Enter last name"
                  className={inputClass}
                />
              </Field>

              <Field label="Email Address" required>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="employee@company.com"
                  className={inputClass}
                />
              </Field>

              <Field label="Mobile Number" required>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  placeholder="10 digit mobile number"
                  className={inputClass}
                />
              </Field>

              <Field label="Gender" required>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select Gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </Field>

              <Field label="Date of Birth">
                <input
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>

              <Field label="Blood Group">
                <select
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select Blood Group</option>

                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                    (group) => (
                      <option key={group}>{group}</option>
                    ),
                  )}
                </select>
              </Field>

              <Field label="Marital Status">
                <select
                  name="maritalStatus"
                  value={form.maritalStatus}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select Status</option>
                  <option>Single</option>
                  <option>Married</option>
                  <option>Other</option>
                </select>
              </Field>

              <Field label="Address">
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Enter full address"
                  className={inputClass}
                />
              </Field>

              <Field label="City">
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className={inputClass}
                />
              </Field>

              <Field label="State">
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  className={inputClass}
                />
              </Field>

              <Field label="PIN Code">
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  maxLength={6}
                  placeholder="6 digit PIN code"
                  className={inputClass}
                />
              </Field>
            </div>
          </FormSection>

          {/* PROFESSIONAL INFORMATION */}
          <FormSection
            title="Professional Information"
            description="Employee job role, department and joining details."
            icon={Briefcase}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Employee ID" required>
                <input
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  required
                  placeholder="EMP001"
                  className={inputClass}
                />
              </Field>

              <Field label="Department" required>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select Department</option>

                  {[
                    "IT",
                    "HR",
                    "Finance",
                    "Marketing",
                    "Sales",
                    "Operations",
                    "Administration",
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>

              <Field label="Designation" required>
                <input
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  required
                  placeholder="Enter designation"
                  className={inputClass}
                />
              </Field>

              <Field label="Reporting Manager">
                <input
                  name="manager"
                  value={form.manager}
                  onChange={handleChange}
                  placeholder="Manager name"
                  className={inputClass}
                />
              </Field>

              <Field label="Joining Date" required>
                <input
                  type="date"
                  name="joiningDate"
                  value={form.joiningDate}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </Field>

              <Field label="Employment Type">
                <select
                  name="employmentType"
                  value={form.employmentType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Intern</option>
                  <option>Temporary</option>
                </select>
              </Field>

              <Field label="Work Location">
                <input
                  name="workLocation"
                  value={form.workLocation}
                  onChange={handleChange}
                  placeholder="Office location"
                  className={inputClass}
                />
              </Field>

              <Field label="Employment Status">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>On Probation</option>
                </select>
              </Field>

              <Field label="Probation Period">
                <select
                  name="probationPeriod"
                  value={form.probationPeriod}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>None</option>
                  <option>1 Month</option>
                  <option>3 Months</option>
                  <option>6 Months</option>
                </select>
              </Field>
            </div>
          </FormSection>

          {/* SALARY INFORMATION */}
          <FormSection
            title="Salary Information"
            description="Employee compensation details."
            icon={Wallet}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Basic Salary (₹)">
                <input
                  type="number"
                  min="0"
                  name="basicSalary"
                  value={form.basicSalary}
                  onChange={handleChange}
                  placeholder="Basic salary"
                  className={inputClass}
                />
              </Field>

              <Field label="HRA (₹)">
                <input
                  type="number"
                  min="0"
                  name="hra"
                  value={form.hra}
                  onChange={handleChange}
                  placeholder="HRA"
                  className={inputClass}
                />
              </Field>

              <Field label="Other Allowances (₹)">
                <input
                  type="number"
                  min="0"
                  name="allowances"
                  value={form.allowances}
                  onChange={handleChange}
                  placeholder="Other allowances"
                  className={inputClass}
                />
              </Field>
            </div>
          </FormSection>

          {/* BANK INFORMATION */}
          <FormSection
            title="Bank Information"
            description="Bank account details for salary processing."
            icon={Building2}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <Field label="Bank Name">
                <input
                  name="bankName"
                  value={form.bankName}
                  onChange={handleChange}
                  placeholder="Bank name"
                  className={inputClass}
                />
              </Field>

              <Field label="Account Holder Name">
                <input
                  name="accountHolder"
                  value={form.accountHolder}
                  onChange={handleChange}
                  placeholder="Account holder name"
                  className={inputClass}
                />
              </Field>

              <Field label="Account Number">
                <input
                  type="password"
                  name="accountNumber"
                  value={form.accountNumber}
                  onChange={handleChange}
                  placeholder="Account number"
                  className={inputClass}
                />
              </Field>

              <Field label="IFSC Code">
                <input
                  name="ifsc"
                  value={form.ifsc}
                  onChange={handleChange}
                  placeholder="e.g. SBIN0001234"
                  className={inputClass}
                />
              </Field>
            </div>
          </FormSection>

          {/* EMPLOYEE DOCUMENTS */}
          <FormSection
            title="Employee Documents"
            description="Upload verification and educational documents."
            icon={FileText}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {documentFields.map((doc) => (
                <div key={doc.name}>
                  <label className={labelClass}>{doc.label}</label>

                  <label className="flex min-h-[90px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-blue-400 hover:bg-blue-50">
                    <Upload size={22} className="text-blue-600" />

                    <span className="mt-2 break-all text-xs font-medium text-slate-600">
                      {documents[doc.name]?.fileName || "Click to upload"}
                    </span>

                    <span className="mt-1 text-[10px] text-slate-400">
                      PDF, JPG or PNG · Max 2 MB
                    </span>

                    <input
                      type="file"
                      name={doc.name}
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={handleDocument}
                    />
                  </label>
                </div>
              ))}
            </div>
          </FormSection>

          {/* FORM BUTTONS */}
          <div className="flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
            <Link
              href="/people-management/employees"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X size={17} />
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Employee"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

// Reusable Section
function FormSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={22} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

// Reusable Input Field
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
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}
    </div>
  );
}
