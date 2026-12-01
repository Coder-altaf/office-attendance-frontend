"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Plus,
  Search,
  Megaphone,
  Users,
  Send,
  Pencil,
  Trash2,
  Eye,
  X,
  CalendarDays,
  Clock,
  CheckCircle,
} from "lucide-react";

type Announcement = {
  id: string;
  title: string;
  category: string;
  description: string;
  audience: string;
  priority: "Low" | "Medium" | "High";
  publishDate: string;
  expiryDate: string;
  status: "Draft" | "Published";
  createdAt: string;
};

const STORAGE_KEY = "companyAnnouncements";

const emptyForm = {
  title: "",
  category: "General",
  description: "",
  audience: "All Employees",
  priority: "Medium" as "Low" | "Medium" | "High",
  publishDate: new Date().toISOString().slice(0, 10),
  expiryDate: "",
  status: "Draft" as "Draft" | "Published",
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState<Announcement | null>(null);
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setAnnouncements(JSON.parse(saved));
      }
    } catch {
      setMessage("Unable to load announcements.");
    }
  }, []);

  const saveAnnouncements = (updated: Announcement[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setAnnouncements(updated);
      return true;
    } catch {
      setMessage("Unable to save announcement.");
      return false;
    }
  };

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const matchesSearch =
        `${item.title} ${item.category} ${item.description} ${item.audience}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [announcements, search, statusFilter, categoryFilter]);

  const publishedCount = announcements.filter(
    (item) => item.status === "Published",
  ).length;

  const draftCount = announcements.filter(
    (item) => item.status === "Draft",
  ).length;

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (item: Announcement) => {
    setEditingItem(item);

    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      audience: item.audience,
      priority: item.priority,
      publishDate: item.publishDate,
      expiryDate: item.expiryDate,
      status: item.status,
    });

    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim() || !form.publishDate) {
      setMessage("Please fill all required fields.");
      return;
    }

    if (form.expiryDate && form.expiryDate < form.publishDate) {
      setMessage("Expiry date cannot be earlier than publish date.");
      return;
    }

    const announcement: Announcement = {
      id: editingItem?.id || `ANN-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      audience: form.audience,
      priority: form.priority,
      publishDate: form.publishDate,
      expiryDate: form.expiryDate,
      status: form.status,
      createdAt: editingItem?.createdAt || new Date().toISOString(),
    };

    const updated = editingItem
      ? announcements.map((item) =>
          item.id === editingItem.id ? announcement : item,
        )
      : [announcement, ...announcements];

    if (saveAnnouncements(updated)) {
      setShowModal(false);
      setEditingItem(null);
      setForm(emptyForm);
      setMessage(
        editingItem
          ? "Announcement updated successfully."
          : "Announcement created successfully.",
      );
    }
  };

  const deleteAnnouncement = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }

    const updated = announcements.filter((item) => item.id !== id);

    if (saveAnnouncements(updated)) {
      setMessage("Announcement deleted successfully.");
      if (viewItem?.id === id) setViewItem(null);
    }
  };

  const changeStatus = (id: string, status: "Draft" | "Published") => {
    const updated = announcements.map((item) =>
      item.id === id ? { ...item, status } : item,
    );

    if (saveAnnouncements(updated)) {
      setMessage(
        status === "Published"
          ? "Announcement published successfully."
          : "Announcement moved to Draft.",
      );
    }
  };

  const priorityStyle = (priority: string) => {
    if (priority === "High") {
      return "bg-red-100 text-red-700";
    }

    if (priority === "Medium") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
            <p className="mt-1 text-sm text-gray-500">
              Create and manage company announcements and notices.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Announcement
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
            title="Total Announcements"
            value={String(announcements.length)}
            icon={<Megaphone size={22} />}
            color="blue"
          />

          <StatCard
            title="Published"
            value={String(publishedCount)}
            icon={<CheckCircle size={22} />}
            color="green"
          />

          <StatCard
            title="Draft"
            value={String(draftCount)}
            icon={<Clock size={22} />}
            color="orange"
          />

          <StatCard
            title="Audience Groups"
            value={String(
              new Set(announcements.map((item) => item.audience)).size,
            )}
            icon={<Users size={22} />}
            color="purple"
          />
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Announcement Records
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage all company notices.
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
                  placeholder="Search announcement..."
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-60"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border px-3 py-2.5 text-sm"
              >
                <option value="All">All Categories</option>
                <option value="General">General</option>
                <option value="Holiday">Holiday</option>
                <option value="Meeting">Meeting</option>
                <option value="Policy">Policy</option>
                <option value="Event">Event</option>
                <option value="Important">Important</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border px-3 py-2.5 text-sm"
              >
                <option value="All">All Status</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
        </div>

        {/* Announcement Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Announcement</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Audience</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Publish Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredAnnouncements.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {item.title}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                        {item.description}
                      </p>
                    </td>

                    <td className="px-5 py-4">{item.category}</td>
                    <td className="px-5 py-4">{item.audience}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle(item.priority)}`}
                      >
                        {item.priority}
                      </span>
                    </td>

                    <td className="px-5 py-4">{item.publishDate}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Published"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="View"
                          onClick={() => setViewItem(item)}
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(item)}
                          className="rounded-lg border p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil size={16} />
                        </button>

                        {item.status === "Draft" ? (
                          <button
                            title="Publish"
                            onClick={() => changeStatus(item.id, "Published")}
                            className="rounded-lg border border-green-200 p-2 text-green-600 hover:bg-green-50"
                          >
                            <Send size={16} />
                          </button>
                        ) : (
                          <button
                            title="Move to Draft"
                            onClick={() => changeStatus(item.id, "Draft")}
                            className="rounded-lg border border-yellow-200 p-2 text-yellow-600 hover:bg-yellow-50"
                          >
                            <Clock size={16} />
                          </button>
                        )}

                        <button
                          title="Delete"
                          onClick={() => deleteAnnouncement(item.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredAnnouncements.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-14 text-center">
                      <Megaphone
                        size={38}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="font-semibold text-gray-700">
                        No announcements found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Click Create Announcement to add a new notice.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {editingItem ? "Edit Announcement" : "Create Announcement"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Enter company announcement details.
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
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Announcement Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Enter announcement title"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Category">
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option>General</option>
                      <option>Holiday</option>
                      <option>Meeting</option>
                      <option>Policy</option>
                      <option>Event</option>
                      <option>Important</option>
                    </select>
                  </FormField>

                  <FormField label="Target Audience">
                    <select
                      value={form.audience}
                      onChange={(e) =>
                        setForm({ ...form, audience: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option>All Employees</option>
                      <option>HR Department</option>
                      <option>IT Department</option>
                      <option>Management</option>
                      <option>Finance Department</option>
                    </select>
                  </FormField>

                  <FormField label="Priority">
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          priority: e.target.value as "Low" | "Medium" | "High",
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </FormField>

                  <FormField label="Status">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as "Draft" | "Published",
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </FormField>

                  <FormField label="Publish Date *">
                    <input
                      type="date"
                      required
                      value={form.publishDate}
                      onChange={(e) =>
                        setForm({ ...form, publishDate: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>

                  <FormField label="Expiry Date">
                    <input
                      type="date"
                      min={form.publishDate}
                      value={form.expiryDate}
                      onChange={(e) =>
                        setForm({ ...form, expiryDate: e.target.value })
                      }
                      className="w-full rounded-lg border px-3 py-2.5 text-sm"
                    />
                  </FormField>
                </div>

                <FormField label="Announcement Description *">
                  <textarea
                    required
                    rows={5}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Write announcement details..."
                    className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </FormField>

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
                    {editingItem ? "Update Announcement" : "Save Announcement"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  Announcement Details
                </h2>
                <button
                  onClick={() => setViewItem(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                {viewItem.title}
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                {viewItem.description}
              </p>

              <div className="mt-5 space-y-3 rounded-lg bg-gray-50 p-4 text-sm">
                <Detail label="Category" value={viewItem.category} />
                <Detail label="Audience" value={viewItem.audience} />
                <Detail label="Priority" value={viewItem.priority} />
                <Detail label="Publish Date" value={viewItem.publishDate} />
                <Detail
                  label="Expiry Date"
                  value={viewItem.expiryDate || "No expiry"}
                />
                <Detail label="Status" value={viewItem.status} />
              </div>

              <button
                onClick={() => setViewItem(null)}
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
    <div className="flex justify-between gap-3 border-b border-gray-200 pb-2 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-800">{value}</span>
    </div>
  );
}
