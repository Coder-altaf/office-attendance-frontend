import DashboardLayout from "../components/layout/DashboardLayout";
import Stats from "../components/dashboard/Stats";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import AttendanceTable from "../components/dashboard/AttendanceTable";
import TodayDate from "../components/dashboard/TodayDate";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Dashboard Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Dashboard Overview
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Welcome back! Here is your office attendance overview.
            </p>
          </div>

          {/* Today's Date */}
          <TodayDate />
        </div>

        {/* Stats Cards */}
        <Stats />

        {/* Attendance Chart */}
        <AttendanceChart />

        {/* Attendance Table */}
        <AttendanceTable />
      </div>
    </DashboardLayout>
  );
}
