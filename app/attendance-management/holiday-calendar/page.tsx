"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  CalendarDays,
  CalendarCheck,
  CalendarX,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";

interface Holiday {
  id: number;
  name: string;
  date: string;
  type: "National" | "Festival" | "Company";
  description: string;
}

const STORAGE_KEY = "companyHolidays";

const initialHolidays: Holiday[] = [
  {
    id: 1,
    name: "Republic Day",
    date: "2026-01-26",
    type: "National",
    description: "Republic Day of India",
  },
  {
    id: 2,
    name: "Holi",
    date: "2026-03-04",
    type: "Festival",
    description: "Festival of Colours",
  },
  {
    id: 3,
    name: "Independence Day",
    date: "2026-08-15",
    type: "National",
    description: "Independence Day of India",
  },
  {
    id: 4,
    name: "Diwali",
    date: "2026-11-08",
    type: "Festival",
    description: "Festival of Lights",
  },
];

export default function HolidayCalendarPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Prerender-safe date state
  const [today, setToday] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [viewHoliday, setViewHoliday] = useState<Holiday | null>(null);

  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  const [deletingHoliday, setDeletingHoliday] = useState<Holiday | null>(null);

  const [editForm, setEditForm] = useState({
    name: "",
    date: "",
    type: "National" as Holiday["type"],
    description: "",
  });

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Load current date and localStorage after mounting
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();

      const year = now.getFullYear();

      const month = String(now.getMonth() + 1).padStart(2, "0");

      const day = String(now.getDate()).padStart(2, "0");

      setToday(`${year}-${month}-${day}`);

      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          setHolidays(Array.isArray(parsed) ? parsed : initialHolidays);
        } else {
          setHolidays(initialHolidays);
        }

        setLoaded(true);
      } catch {
        setNotice({
          type: "error",
          message: "Unable to load holiday records.",
        });
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Save holidays to localStorage
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(holidays));
    } catch (error) {
      console.error("Unable to save holidays:", error);
    }
  }, [holidays, loaded]);

  // Automatically hide notification
  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [notice]);

  // Upcoming holiday calculation
  const upcoming = today ? holidays.filter((h) => h.date >= today).length : 0;

  // Past holiday calculation
  const past = today ? holidays.filter((h) => h.date < today).length : 0;

  // Search and filter holidays
  const filteredHolidays = useMemo(() => {
    return holidays
      .filter((h) => {
        const q = search.toLowerCase();

        const matchesSearch =
          h.name.toLowerCase().includes(q) ||
          h.description.toLowerCase().includes(q);

        const matchesType = filter === "All" || h.type === filter;

        return matchesSearch && matchesType;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [holidays, search, filter]);

  // Format holiday date
  function formatDate(date: string) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  // Format holiday day
  function formatDay(date: string) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "long",
    });
  }

  // Open edit modal
  function openEdit(holiday: Holiday) {
    setEditingHoliday(holiday);

    setEditForm({
      name: holiday.name,
      date: holiday.date,
      type: holiday.type,
      description: holiday.description,
    });
  }

  // Save edited holiday
  function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingHoliday || !loaded) return;

    if (!editForm.name.trim() || !editForm.date) {
      setNotice({
        type: "error",
        message: "Please enter holiday name and date.",
      });

      return;
    }

    const duplicate = holidays.some(
      (h) =>
        h.id !== editingHoliday.id &&
        h.date === editForm.date &&
        h.name.toLowerCase() === editForm.name.trim().toLowerCase(),
    );

    if (duplicate) {
      setNotice({
        type: "error",
        message: "This holiday already exists.",
      });

      return;
    }

    const updated = holidays.map((h) =>
      h.id === editingHoliday.id
        ? {
            ...h,
            ...editForm,
            name: editForm.name.trim(),
            description: editForm.description.trim(),
          }
        : h,
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      setHolidays(updated);
      setEditingHoliday(null);

      setNotice({
        type: "success",
        message: "Holiday updated successfully!",
      });
    } catch {
      setNotice({
        type: "error",
        message: "Unable to update holiday.",
      });
    }
  }

  // Delete holiday
  function confirmDelete() {
    if (!deletingHoliday || !loaded) return;

    const updated = holidays.filter((h) => h.id !== deletingHoliday.id);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      setHolidays(updated);
      setDeletingHoliday(null);

      setNotice({
        type: "success",
        message: "Holiday deleted successfully!",
      });
    } catch {
      setNotice({
        type: "error",
        message: "Unable to delete holiday.",
      });
    }
  }

  // Holiday type colors
  const typeStyle: Record<Holiday["type"], string> = {
    National: "bg-blue-50 text-blue-700",
    Festival: "bg-purple-50 text-purple-700",
    Company: "bg-amber-50 text-amber-700",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Notification */}
        {notice && (
          <div className="fixed right-5 top-5 z-[120] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
            <div
              className={`rounded-full p-2 ${
                notice.type === "success"
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {notice.type === "success" ? (
                <CheckCircle2 size={22} />
              ) : (
                <AlertTriangle size={22} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-bold text-slate-800">
                {notice.type === "success" ? "Success" : "Error"}
              </p>

              <p className="text-sm text-slate-600">{notice.message}</p>
            </div>

            <button
              type="button"
              aria-label="Close notification"
              onClick={() => setNotice(null)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Holiday Calendar
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage company holidays and festival schedules.
            </p>
          </div>

          <Link
            href="/attendance-management/holiday-calendar/add"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Holiday
          </Link>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Holidays"
            value={holidays.length}
            icon={<CalendarDays />}
            color="blue"
          />

          <StatCard
            title="Upcoming Holidays"
            value={upcoming}
            icon={<CalendarCheck />}
            color="green"
          />

          <StatCard
            title="Past Holidays"
            value={past}
            icon={<CalendarX />}
            color="amber"
          />
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col gap-3 sm:flex-row text-slate-500">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <Search size={18} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search holiday..."
              className="w-full text-sm outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Types</option>
            <option value="National">National</option>
            <option value="Festival">Festival</option>
            <option value="Company">Company</option>
          </select>
        </div>

        {/* Holiday Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Table Header */}
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-800">All Holidays</h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage your holiday calendar.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Holiday Name",
                    "Date",
                    "Day",
                    "Type",
                    "Description",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className="px-5 py-4 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {/* Loading State */}
                {!loaded && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      {notice?.type === "error"
                        ? notice.message
                        : "Loading holiday calendar..."}
                    </td>
                  </tr>
                )}

                {/* Holiday Records */}
                {loaded &&
                  filteredHolidays.map((holiday) => (
                    <tr key={holiday.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {holiday.name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(holiday.date)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDay(holiday.date)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            typeStyle[holiday.type]
                          }`}
                        >
                          {holiday.type}
                        </span>
                      </td>

                      <td className="max-w-[220px] truncate px-5 py-4 text-slate-500">
                        {holiday.description || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          {/* View Button */}
                          <ActionButton
                            title="View Holiday"
                            onClick={() => setViewHoliday(holiday)}
                          >
                            <Eye size={16} />
                          </ActionButton>

                          {/* Edit Button */}
                          <ActionButton
                            title="Edit Holiday"
                            onClick={() => openEdit(holiday)}
                          >
                            <Pencil size={16} />
                          </ActionButton>

                          {/* Delete Button */}
                          <ActionButton
                            title="Delete Holiday"
                            danger
                            onClick={() => setDeletingHoliday(holiday)}
                          >
                            <Trash2 size={16} />
                          </ActionButton>
                        </div>
                      </td>
                    </tr>
                  ))}

                {/* Empty State */}
                {loaded && filteredHolidays.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      <CalendarDays
                        size={36}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p>No holidays found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
            Showing {filteredHolidays.length} of {holidays.length} holidays
          </div>
        </div>

        {/* View Holiday Modal */}
        {viewHoliday && (
          <Modal title="Holiday Details" onClose={() => setViewHoliday(null)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Holiday Name" value={viewHoliday.name} />

              <Detail label="Date" value={formatDate(viewHoliday.date)} />

              <Detail label="Day" value={formatDay(viewHoliday.date)} />

              <Detail label="Holiday Type" value={viewHoliday.type} />

              <div className="sm:col-span-2">
                <Detail
                  label="Description"
                  value={viewHoliday.description || "-"}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewHoliday(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </Modal>
        )}

        {/* Edit Holiday Modal */}
        {editingHoliday && (
          <Modal title="Edit Holiday" onClose={() => setEditingHoliday(null)}>
            <form onSubmit={saveEdit} className="space-y-4">
              <HolidayFields form={editForm} setForm={setEditForm} />

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setEditingHoliday(null)}
                  className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* Delete Confirmation Modal */}
        {deletingHoliday && (
          <Modal
            title="Delete Holiday?"
            onClose={() => setDeletingHoliday(null)}
          >
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-red-100 p-3 text-red-600">
                <AlertTriangle size={23} />
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  Are you sure you want to delete this holiday?
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  <strong className="text-slate-700">
                    {deletingHoliday.name}
                  </strong>{" "}
                  will be permanently removed from this calendar.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingHoliday(null)}
                className="rounded-xl border px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Yes, Delete
              </button>
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
}

// Statistics Card Component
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
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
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

// Action Button Component
function ActionButton({
  children,
  title,
  onClick,
  danger = false,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`rounded-lg p-2 transition ${
        danger
          ? "text-red-600 hover:bg-red-50"
          : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
      }`}
    >
      {children}
    </button>
  );
}

// Reusable Modal Component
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
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>

          <button
            type="button"
            aria-label="Close modal"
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

// Holiday Detail Component
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

// Holiday Form Fields Component
function HolidayFields({
  form,
  setForm,
}: {
  form: {
    name: string;
    date: string;
    type: Holiday["type"];
    description: string;
  };

  setForm: (value: {
    name: string;
    date: string;
    type: Holiday["type"];
    description: string;
  }) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {/* Holiday Name */}
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Holiday Name *
        </span>

        <input
          required
          value={form.name}
          onChange={(e) =>
            setForm({
              ...form,
              name: e.target.value,
            })
          }
          placeholder="Enter holiday name"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </label>

      {/* Holiday Date */}
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Holiday Date *
        </span>

        <input
          required
          type="date"
          value={form.date}
          onChange={(e) =>
            setForm({
              ...form,
              date: e.target.value,
            })
          }
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </label>

      {/* Holiday Type */}
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Holiday Type *
        </span>

        <select
          value={form.type}
          onChange={(e) =>
            setForm({
              ...form,
              type: e.target.value as Holiday["type"],
            })
          }
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="National">National Holiday</option>

          <option value="Festival">Festival</option>

          <option value="Company">Company Holiday</option>
        </select>
      </label>

      {/* Description */}
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-700">
          Description
        </span>

        <input
          value={form.description}
          onChange={(e) =>
            setForm({
              ...form,
              description: e.target.value,
            })
          }
          placeholder="Enter description"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </label>
    </div>
  );
}
