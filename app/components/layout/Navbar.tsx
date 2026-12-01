"use client";

import { Bell, Search, Menu } from "lucide-react";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:h-20 lg:px-8">
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="shrink-0 rounded-xl bg-slate-100 p-2.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-slate-800 sm:text-xl">
            Office Dashboard
          </h2>

          <p className="hidden text-sm text-slate-500 sm:block">
            Manage your employees and attendance
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {/* Search */}
        <button
          aria-label="Search"
          className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 sm:p-3"
        >
          <Search size={20} />
        </button>

        {/* Notification */}
        <button
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 sm:p-3"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">Admin</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white sm:h-11 sm:w-11">
            A
          </div>
        </div>
      </div>
    </header>
  );
}
