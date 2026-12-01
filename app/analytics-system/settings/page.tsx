"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  Building2,
  Clock,
  CalendarDays,
  Bell,
  Save,
  RotateCcw,
} from "lucide-react";

type SettingsData = {
  companyName: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  workStart: string;
  workEnd: string;
  graceMinutes: number;
  weeklyOff: string;
  annualLeave: number;
  sickLeave: number;
  leaveApproval: boolean;
  emailNotifications: boolean;
  attendanceNotifications: boolean;
  leaveNotifications: boolean;
};

const defaultSettings: SettingsData = {
  companyName: "My Company",
  email: "admin@company.com",
  phone: "",
  website: "",
  address: "",
  workStart: "09:00",
  workEnd: "18:00",
  graceMinutes: 15,
  weeklyOff: "Sunday",
  annualLeave: 12,
  sickLeave: 6,
  leaveApproval: true,
  emailNotifications: true,
  attendanceNotifications: true,
  leaveNotifications: true,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("systemSettings");

    if (stored) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      } catch {
        setSettings(defaultSettings);
      }
    }
  }, []);

  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K],
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem("systemSettings", JSON.stringify(settings));

    setSaved(true);
  };

  const handleReset = () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset all settings?",
    );

    if (!confirmReset) return;

    setSettings(defaultSettings);
    localStorage.setItem("systemSettings", JSON.stringify(defaultSettings));
    setSaved(false);
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              System Settings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your company and system preferences.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Save size={16} />
              Save Settings
            </button>
          </div>
        </div>

        {saved && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-700">
            Settings saved successfully!
          </div>
        )}

        {/* Company Profile */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b pb-4">
            <div className="rounded-lg bg-blue-100 p-2.5 text-blue-600">
              <Building2 size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Company Profile</h2>
              <p className="text-sm text-gray-500">Basic company information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Company Name</label>
              <input
                className={inputClass}
                value={settings.companyName}
                onChange={(e) => updateSetting("companyName", e.target.value)}
                placeholder="Enter company name"
              />
            </div>

            <div>
              <label className={labelClass}>Company Email</label>
              <input
                type="email"
                className={inputClass}
                value={settings.email}
                onChange={(e) => updateSetting("email", e.target.value)}
                placeholder="Enter email"
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                type="tel"
                className={inputClass}
                value={settings.phone}
                onChange={(e) => updateSetting("phone", e.target.value)}
                placeholder="Enter phone number"
              />
            </div>

            <div>
              <label className={labelClass}>Website</label>
              <input
                type="url"
                className={inputClass}
                value={settings.website}
                onChange={(e) => updateSetting("website", e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Company Address</label>
              <textarea
                className={inputClass}
                rows={3}
                value={settings.address}
                onChange={(e) => updateSetting("address", e.target.value)}
                placeholder="Enter company address"
              />
            </div>
          </div>
        </section>

        {/* Attendance Settings */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b pb-4">
            <div className="rounded-lg bg-purple-100 p-2.5 text-purple-600">
              <Clock size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">
                Attendance Settings
              </h2>
              <p className="text-sm text-gray-500">
                Configure office working hours
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Office Start Time</label>
              <input
                type="time"
                className={inputClass}
                value={settings.workStart}
                onChange={(e) => updateSetting("workStart", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Office End Time</label>
              <input
                type="time"
                className={inputClass}
                value={settings.workEnd}
                onChange={(e) => updateSetting("workEnd", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Grace Period (Minutes)</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={settings.graceMinutes}
                onChange={(e) =>
                  updateSetting(
                    "graceMinutes",
                    Math.max(0, Number(e.target.value)),
                  )
                }
              />
            </div>

            <div>
              <label className={labelClass}>Weekly Off</label>
              <select
                className={inputClass}
                value={settings.weeklyOff}
                onChange={(e) => updateSetting("weeklyOff", e.target.value)}
              >
                {[
                  "Sunday",
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ].map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Leave Settings */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b pb-4">
            <div className="rounded-lg bg-green-100 p-2.5 text-green-600">
              <CalendarDays size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Leave Settings</h2>
              <p className="text-sm text-gray-500">
                Configure employee leave policies
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Annual Leave (Days)</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={settings.annualLeave}
                onChange={(e) =>
                  updateSetting(
                    "annualLeave",
                    Math.max(0, Number(e.target.value)),
                  )
                }
              />
            </div>

            <div>
              <label className={labelClass}>Sick Leave (Days)</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={settings.sickLeave}
                onChange={(e) =>
                  updateSetting(
                    "sickLeave",
                    Math.max(0, Number(e.target.value)),
                  )
                }
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Require Leave Approval
              </p>
              <p className="text-xs text-gray-500">
                Admin approval required for leave requests
              </p>
            </div>

            <input
              type="checkbox"
              checked={settings.leaveApproval}
              onChange={(e) => updateSetting("leaveApproval", e.target.checked)}
              className="h-5 w-5 accent-blue-600"
            />
          </div>
        </section>

        {/* Notification Settings */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3 border-b pb-4">
            <div className="rounded-lg bg-orange-100 p-2.5 text-orange-600">
              <Bell size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">
                Notification Settings
              </h2>
              <p className="text-sm text-gray-500">
                Manage notification preferences
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                key: "emailNotifications" as const,
                title: "Email Notifications",
                description: "Receive important updates through email",
              },
              {
                key: "attendanceNotifications" as const,
                title: "Attendance Notifications",
                description: "Get alerts for attendance activities",
              },
              {
                key: "leaveNotifications" as const,
                title: "Leave Notifications",
                description: "Get alerts for leave requests and approvals",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>

                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) => updateSetting(item.key, e.target.checked)}
                  className="h-5 w-5 accent-blue-600"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            onClick={handleReset}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Reset All
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
