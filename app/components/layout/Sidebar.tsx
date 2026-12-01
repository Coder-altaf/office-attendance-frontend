"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import {
  LayoutDashboard,
  Users,
  UserPlus,
  Building2,
  Briefcase,
  Network,
  ScanFace,
  CalendarCheck,
  Clock,
  CalendarDays,
  Timer,
  ClipboardCheck,
  FolderOpen,
  Wallet,
  ChartColumn,
  Megaphone,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronDown,
  X,
  Scan,
} from "lucide-react";

// ================= MENU GROUPS =================

const menuGroups = [
  {
    title: "PEOPLE MANAGEMENT",
    icon: Users,
    items: [
      {
        name: "Employees",
        href: "/people-management/employees",
        icon: Users,
      },
      {
        name: "Add Employee",
        href: "/people-management/add-employee",
        icon: UserPlus,
      },
      {
        name: "Departments",
        href: "/people-management/departments",
        icon: Building2,
      },
      {
        name: "Designations",
        href: "/people-management/designations",
        icon: Briefcase,
      },
      {
        name: "Organization Chart",
        href: "/people-management/organization-chart",
        icon: Network,
      },
    ],
  },
  {
    title: "ATTENDANCE MANAGEMENT",
    icon: CalendarCheck,
    items: [
      {
        name: "Face Recognition",
        href: "/attendance-management/face-recognition",
        icon: ScanFace,
      },
      {
        name: "Attendance",
        href: "/attendance-management/attendance",
        icon: CalendarCheck,
      },
      {
        name: "Check In / Check Out",
        href: "/attendance-management/checkin-checkout",
        icon: Clock,
      },
      {
        name: "Shift Management",
        href: "/attendance-management/shift-management",
        icon: CalendarDays,
      },
      {
        name: "Overtime Management",
        href: "/attendance-management/overtime-management",
        icon: Timer,
      },
      {
        name: "Holiday Calendar",
        href: "/attendance-management/holiday-calendar",
        icon: CalendarDays,
      },
    ],
  },
  {
    title: "LEAVE MANAGEMENT",
    icon: CalendarDays,
    items: [
      {
        name: "Leave Requests",
        href: "/leave-management/leave-requests",
        icon: CalendarDays,
      },
      {
        name: "Leave Approval",
        href: "/leave-management/leave-approval",
        icon: ClipboardCheck,
      },
      {
        name: "Leave Balance",
        href: "/leave-management/leave-balance",
        icon: CalendarCheck,
      },
    ],
  },
  {
    title: "HR MANAGEMENT",
    icon: Briefcase,
    items: [
      {
        name: "Onboarding",
        href: "/hr-management/onboarding",
        icon: UserPlus,
      },
      {
        name: "Offboarding",
        href: "/hr-management/offboarding",
        icon: LogOut,
      },
      {
        name: "Employee Documents",
        href: "/hr-management/employee-documents",
        icon: FolderOpen,
      },
      {
        name: "Payroll",
        href: "/hr-management/payroll",
        icon: Wallet,
      },
      {
        name: "Performance",
        href: "/hr-management/performance",
        icon: ChartColumn,
      },
    ],
  },
  {
    title: "ANALYTICS & SYSTEM",
    icon: ChartColumn,
    items: [
      {
        name: "Reports",
        href: "/analytics-system/reports",
        icon: ChartColumn,
      },
      {
        name: "Announcements",
        href: "/analytics-system/announcements",
        icon: Megaphone,
      },
      {
        name: "User & Roles",
        href: "/analytics-system/users-roles",
        icon: Users,
      },
      {
        name: "Settings",
        href: "/analytics-system/settings",
        icon: Settings,
      },
      {
        name: "Audit Logs",
        href: "/analytics-system/audit-logs",
        icon: ShieldCheck,
      },
    ],
  },
];

// ================= TYPES =================

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

// ================= SIDEBAR CONTENT =================

function SidebarContent({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const [openGroup, setOpenGroup] = useState<string | null>(null);

  // Check active route
  const isActive = (href: string): boolean => {
    return pathname === href || (pathname?.startsWith(href + "/") ?? false);
  };

  // Automatically open active menu group
  useEffect(() => {
    if (!pathname) return;

    const activeGroup = menuGroups.find((group) =>
      group.items.some(
        (item) =>
          pathname === item.href || pathname.startsWith(item.href + "/"),
      ),
    );

    if (activeGroup) {
      setOpenGroup(activeGroup.title);
    }
  }, [pathname]);

  // Close mobile sidebar after navigation
  const handleNavigation = () => {
    onClose();
  };

  return (
    <>
      {/* ================= MOBILE BACKDROP ================= */}

      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* ================= SIDEBAR ================= */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[280px] max-w-[85vw] flex-col border-r border-white/10 bg-gradient-to-b from-[#0b1730] via-[#071329] to-[#020817] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:w-64 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ================= LOGO ================= */}

        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-5">
          <Link
            href="/dashboard"
            onClick={handleNavigation}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/30">
              <Scan size={25} />
            </div>

            <div>
              <h1 className="text-[22px] font-extrabold tracking-tight">
                <span className="text-blue-400">AI</span> Attend
              </h1>

              <p className="text-[10px] tracking-wider text-slate-400">
                OFFICE ATTENDANCE SYSTEM
              </p>
            </div>
          </Link>

          {/* Mobile close button */}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* ================= NAVIGATION ================= */}

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5 [scrollbar-width:thin] [scrollbar-color:#334155_transparent]">
          {/* Dashboard */}

          <Link
            href="/dashboard"
            onClick={handleNavigation}
            className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
              pathname === "/dashboard"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <LayoutDashboard size={19} />

            <span className="text-sm font-semibold">Dashboard</span>
          </Link>

          {/* ================= MENU GROUPS ================= */}

          {menuGroups.map((group) => {
            const GroupIcon = group.icon;

            const isOpen = openGroup === group.title;

            const hasActiveItem = group.items.some((item) =>
              isActive(item.href),
            );

            return (
              <section key={group.title}>
                {/* Group button */}

                <button
                  type="button"
                  onClick={() =>
                    setOpenGroup((prev) =>
                      prev === group.title ? null : group.title,
                    )
                  }
                  aria-expanded={isOpen}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition ${
                    hasActiveItem
                      ? "text-blue-400"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-[10px] font-bold tracking-[1.1px]">
                    <GroupIcon size={16} />

                    {group.title}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown items */}

                <div
                  className={`grid transition-all duration-300 ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-4 mt-1 space-y-1 border-l border-slate-700/80 pl-3">
                      {group.items.map((item) => {
                        const Icon = item.icon;

                        const active = isActive(item.href);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={handleNavigation}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] transition-all duration-200 ${
                              active
                                ? "bg-blue-600/20 font-semibold text-blue-400 ring-1 ring-blue-500/20"
                                : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                            }`}
                          >
                            <Icon size={16} />

                            <span>{item.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </nav>

        {/* ================= FOOTER ================= */}

        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="rounded-xl border border-blue-400/10 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 p-3.5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/20 p-2 text-blue-400">
                <ScanFace size={20} />
              </div>

              <div>
                <p className="text-xs font-semibold">AI Attendance</p>

                <p className="mt-1 text-[10px] text-slate-400">
                  Smart Employee Management
                </p>
              </div>
            </div>

            {/* System status */}

            <div className="mt-3 flex items-center gap-2 text-[10px] text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              System Ready
            </div>
          </div>

          {/* Logout */}

          <Link
            href="/login"
            onClick={handleNavigation}
            className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </Link>
        </div>
      </aside>
    </>
  );
}

// ================= SUSPENSE WRAPPER =================

export default function Sidebar(props: SidebarProps) {
  return (
    <Suspense fallback={null}>
      <SidebarContent {...props} />
    </Suspense>
  );
}
