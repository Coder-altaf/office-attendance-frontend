"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Users,
  ShieldCheck,
  UserCog,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  CheckCircle,
  Ban,
} from "lucide-react";

type UserRole = "Admin" | "HR" | "Manager" | "Employee";

type SystemUser = {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  role: UserRole;
  status: "Active" | "Inactive";
  createdAt: string;
};

const STORAGE_KEY = "systemUsers";

const emptyForm = {
  name: "",
  email: "",
  employeeId: "",
  department: "",
  role: "Employee" as UserRole,
  status: "Active" as "Active" | "Inactive",
};

export default function UserRolesPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [viewUser, setViewUser] = useState<SystemUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setUsers(JSON.parse(saved));
    } catch {
      setMessage("Unable to load users.");
    }
  }, []);

  const saveUsers = (updated: SystemUser[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setUsers(updated);
      return true;
    } catch {
      setMessage("Unable to save user records.");
      return false;
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        `${user.name} ${user.email} ${user.employeeId} ${user.department}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRole = roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeCount = users.filter((u) => u.status === "Active").length;
  const inactiveCount = users.filter((u) => u.status === "Inactive").length;
  const adminCount = users.filter((u) => u.role === "Admin").length;

  const openAdd = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (user: SystemUser) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      employeeId: user.employeeId,
      department: user.department,
      role: user.role,
      status: user.status,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const employeeId = form.employeeId.trim();

    if (!name || !email || !employeeId || !form.department.trim()) {
      setMessage("Please fill all required fields.");
      return;
    }

    const duplicate = users.some(
      (user) =>
        (user.email.toLowerCase() === email ||
          user.employeeId.toLowerCase() === employeeId.toLowerCase()) &&
        user.id !== editingUser?.id,
    );

    if (duplicate) {
      setMessage("Email or Employee ID already exists.");
      return;
    }

    const user: SystemUser = {
      id: editingUser?.id || `USER-${Date.now()}`,
      name,
      email,
      employeeId,
      department: form.department.trim(),
      role: form.role,
      status: form.status,
      createdAt: editingUser?.createdAt || new Date().toISOString(),
    };

    const updated = editingUser
      ? users.map((item) => (item.id === editingUser.id ? user : item))
      : [user, ...users];

    if (saveUsers(updated)) {
      setShowModal(false);
      setEditingUser(null);
      setForm(emptyForm);
      setMessage(
        editingUser ? "User updated successfully." : "User added successfully.",
      );
    }
  };

  const toggleStatus = (user: SystemUser) => {
    const nextStatus = user.status === "Active" ? "Inactive" : "Active";

    if (!window.confirm(`Change ${user.name}'s status to ${nextStatus}?`)) {
      return;
    }

    const updated = users.map((item) =>
      item.id === user.id
        ? { ...item, status: nextStatus as "Active" | "Inactive" }
        : item,
    );

    if (saveUsers(updated)) {
      setMessage(`User status changed to ${nextStatus}.`);
    }
  };

  const deleteUser = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    const updated = users.filter((user) => user.id !== id);

    if (saveUsers(updated)) {
      setMessage("User deleted successfully.");
      if (viewUser?.id === id) setViewUser(null);
    }
  };

  const roleStyle = (role: UserRole) => {
    const styles: Record<UserRole, string> = {
      Admin: "bg-purple-100 text-purple-700",
      HR: "bg-blue-100 text-blue-700",
      Manager: "bg-orange-100 text-orange-700",
      Employee: "bg-gray-100 text-gray-700",
    };
    return styles[role];
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              User & Roles Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage system users, roles and account status.
            </p>
          </div>

          <button
            onClick={openAdd}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add User
          </button>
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
            title="Total Users"
            value={String(users.length)}
            icon={<Users size={22} />}
            color="blue"
          />
          <StatCard
            title="Active Users"
            value={String(activeCount)}
            icon={<CheckCircle size={22} />}
            color="green"
          />
          <StatCard
            title="Inactive Users"
            value={String(inactiveCount)}
            icon={<Ban size={22} />}
            color="orange"
          />
          <StatCard
            title="Admin Users"
            value={String(adminCount)}
            icon={<ShieldCheck size={22} />}
            color="purple"
          />
        </div>

        {/* Role Information */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <RoleCard
            title="Admin"
            description="Full system access"
            icon={<ShieldCheck size={21} />}
          />
          <RoleCard
            title="HR"
            description="Employee and HR management"
            icon={<UserCog size={21} />}
          />
          <RoleCard
            title="Manager"
            description="Team and approval management"
            icon={<Users size={21} />}
          />
          <RoleCard
            title="Employee"
            description="Personal account access"
            icon={<Users size={21} />}
          />
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-gray-800">System Users</h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredUsers.length} user records found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user..."
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm sm:w-60"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-lg border px-3 py-2.5 text-sm"
              >
                <option value="All">All Roles</option>
                <option value="Admin">Admin</option>
                <option value="HR">HR</option>
                <option value="Manager">Manager</option>
                <option value="Employee">Employee</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border px-3 py-2.5 text-sm"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Employee ID</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </td>

                    <td className="px-5 py-4">{user.employeeId}</td>
                    <td className="px-5 py-4">{user.department}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${roleStyle(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View"
                          onClick={() => setViewUser(user)}
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEdit(user)}
                          className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Change Status"
                          onClick={() => toggleStatus(user)}
                          className="rounded-lg border p-2 text-orange-600 hover:bg-orange-50"
                        >
                          <Ban size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => deleteUser(user.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-14 text-center">
                      <Users size={38} className="mx-auto mb-3 text-gray-300" />
                      <p className="font-semibold text-gray-700">
                        No users found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Click Add User to create a system user.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {editingUser ? "Edit User" : "Add New User"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Enter user details and assign a role.
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Full Name *">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  />
                </FormField>

                <FormField label="Email Address *">
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="Enter email address"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm"
                  />
                </FormField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Employee ID *">
                    <input
                      required
                      value={form.employeeId}
                      onChange={(e) =>
                        setForm({ ...form, employeeId: e.target.value })
                      }
                      placeholder="EMP001"
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>

                  <FormField label="Department *">
                    <input
                      required
                      value={form.department}
                      onChange={(e) =>
                        setForm({ ...form, department: e.target.value })
                      }
                      placeholder="Enter department"
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>

                  <FormField label="Assign Role">
                    <select
                      value={form.role}
                      onChange={(e) =>
                        setForm({ ...form, role: e.target.value as UserRole })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="Admin">Admin</option>
                      <option value="HR">HR</option>
                      <option value="Manager">Manager</option>
                      <option value="Employee">Employee</option>
                    </select>
                  </FormField>

                  <FormField label="Account Status">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as "Active" | "Inactive",
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </FormField>
                </div>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    {editingUser ? "Update User" : "Save User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold">User Details</h2>
                <button
                  onClick={() => setViewUser(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <Detail label="Name" value={viewUser.name} />
                <Detail label="Email" value={viewUser.email} />
                <Detail label="Employee ID" value={viewUser.employeeId} />
                <Detail label="Department" value={viewUser.department} />
                <Detail label="Role" value={viewUser.role} />
                <Detail label="Status" value={viewUser.status} />
              </div>

              <button
                onClick={() => setViewUser(null)}
                className="mt-5 w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}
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
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-3 ${styles[color]}`}>{icon}</div>
      </div>
      <h2 className="mt-3 text-2xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}

function RoleCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">{icon}</div>
        <h3 className="font-semibold text-gray-800">{title}</h3>
      </div>
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-800">{value}</span>
    </div>
  );
}
