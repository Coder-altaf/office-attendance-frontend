"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  Clock,
  LogIn,
  LogOut,
  CalendarDays,
  CheckCircle2,
  Coffee,
} from "lucide-react";

export default function CheckInOutPage() {
  const [checkIn, setCheckIn] = useState<string | null>(null);

  const [checkOut, setCheckOut] = useState<string | null>(null);

  // Prerender-safe initial state
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const [breakMinutes, setBreakMinutes] = useState(0);

  // Live clock runs only in browser
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date());
    };

    const timeout = window.setTimeout(updateTime, 0);

    const interval = window.setInterval(updateTime, 1000);

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  // Format time
  const formatTime = (date: Date | null) => {
    if (!date) return "--:--:--";

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  // Format working duration
  const formatDuration = (minutes: number) => {
    const totalMinutes = Math.max(0, Math.floor(minutes));

    const hours = Math.floor(totalMinutes / 60);

    const mins = totalMinutes % 60;

    return `${hours}h ${mins}m`;
  };

  // Stop working hours calculation after checkout
  const endTime = checkOut ? new Date(checkOut) : currentTime;

  // Calculate working hours excluding break duration
  const workingMinutes =
    checkIn && endTime
      ? Math.max(
          0,
          Math.floor(
            (endTime.getTime() - new Date(checkIn).getTime()) / 60000,
          ) - breakMinutes,
        )
      : 0;

  // Handle Check In
  const handleCheckIn = () => {
    if (checkIn) return;

    const now = new Date();

    setCheckIn(now.toISOString());

    setCurrentTime(now);
  };

  // Handle Check Out
  const handleCheckOut = () => {
    if (!checkIn || checkOut) return;

    const now = new Date();

    setCheckOut(now.toISOString());

    setCurrentTime(now);
  };

  // Handle break duration
  const handleBreakChange = (value: string) => {
    const minutes = Number(value);

    if (!Number.isFinite(minutes)) {
      setBreakMinutes(0);
      return;
    }

    setBreakMinutes(Math.max(0, Math.min(480, Math.floor(minutes))));
  };

  // Format current date safely
  const today = currentTime
    ? currentTime.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Loading date...";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Check In / Check Out
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your daily working hours and attendance.
          </p>
        </div>

        {/* Current Time */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm text-blue-100">Current Time</p>

              <h2 className="mt-2 text-4xl font-bold tabular-nums sm:text-5xl">
                {formatTime(currentTime)}
              </h2>

              <p className="mt-3 text-sm text-blue-100">{today}</p>
            </div>

            <div className="rounded-2xl bg-white/15 p-5">
              <Clock size={42} />
            </div>
          </div>
        </div>

        {/* Employee Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                R
              </div>

              <div>
                <h2 className="font-bold text-slate-800">Rahul Kumar</h2>

                <p className="mt-1 text-sm text-slate-500">
                  EMP001 • Frontend Developer
                </p>
              </div>
            </div>

            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
              IT Department
            </span>
          </div>
        </div>

        {/* Attendance Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Check In Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <LogIn size={24} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">Check In</h2>

                <p className="text-xs text-slate-500">Start your working day</p>
              </div>
            </div>

            <h3 className="my-7 text-3xl font-bold text-slate-800">
              {checkIn ? formatTime(new Date(checkIn)) : "--:--"}
            </h3>

            <button
              type="button"
              onClick={handleCheckIn}
              disabled={!!checkIn || !currentTime}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <LogIn size={20} />

              {checkIn ? "Already Checked In" : "Check In Now"}
            </button>
          </div>

          {/* Check Out Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <LogOut size={24} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">Check Out</h2>

                <p className="text-xs text-slate-500">End your working day</p>
              </div>
            </div>

            <h3 className="my-7 text-3xl font-bold text-slate-800">
              {checkOut ? formatTime(new Date(checkOut)) : "--:--"}
            </h3>

            <button
              type="button"
              onClick={handleCheckOut}
              disabled={!checkIn || !!checkOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <LogOut size={20} />

              {checkOut ? "Already Checked Out" : "Check Out Now"}
            </button>
          </div>
        </div>

        {/* Today's Attendance Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-bold text-slate-800">
            Today&apos;s Attendance Summary
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Check In Time */}
            <div>
              <p className="text-sm text-slate-500">Check In Time</p>

              <p className="mt-2 text-xl font-bold text-slate-800">
                {checkIn ? formatTime(new Date(checkIn)) : "--"}
              </p>
            </div>

            {/* Check Out Time */}
            <div>
              <p className="text-sm text-slate-500">Check Out Time</p>

              <p className="mt-2 text-xl font-bold text-slate-800">
                {checkOut ? formatTime(new Date(checkOut)) : "--"}
              </p>
            </div>

            {/* Working Hours */}
            <div>
              <p className="text-sm text-slate-500">Working Hours</p>

              <p className="mt-2 text-xl font-bold text-blue-600">
                {formatDuration(workingMinutes)}
              </p>
            </div>

            {/* Attendance Status */}
            <div>
              <p className="text-sm text-slate-500">Attendance Status</p>

              <p
                className={`mt-2 flex items-center gap-2 text-sm font-bold ${
                  checkOut
                    ? "text-green-600"
                    : checkIn
                      ? "text-blue-600"
                      : "text-slate-500"
                }`}
              >
                <CheckCircle2 size={18} />

                {checkOut
                  ? "Completed"
                  : checkIn
                    ? "Working"
                    : "Not Checked In"}
              </p>
            </div>
          </div>
        </div>

        {/* Break Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Coffee size={23} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">Break Information</h2>

              <p className="text-sm text-slate-500">
                Enter your total break duration for today.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <input
              type="number"
              min="0"
              max="480"
              step="1"
              value={breakMinutes}
              disabled={!!checkOut}
              onChange={(e) => handleBreakChange(e.target.value)}
              className="w-36 rounded-xl border border-slate-200 px-4 py-3 text-slate-500 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100"
            />

            <span className="text-sm text-slate-500">Minutes</span>

            <span className="rounded-lg bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-700">
              {formatDuration(breakMinutes)}
            </span>
          </div>
        </div>

        {/* Demo Information */}
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
          <div className="flex items-center gap-2 font-semibold">
            <CalendarDays size={18} />
            Demo Attendance System
          </div>

          <p className="mt-2 leading-6">
            Check-in, check-out and break information currently run in browser
            memory. Refreshing the page will reset this demo. Actual attendance
            will be saved through Laravel and MySQL.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
