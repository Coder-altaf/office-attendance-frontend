"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const attendanceData = [
  { day: "Mon", present: 120, absent: 15 },
  { day: "Tue", present: 132, absent: 12 },
  { day: "Wed", present: 125, absent: 18 },
  { day: "Thu", present: 140, absent: 10 },
  { day: "Fri", present: 135, absent: 14 },
  { day: "Sat", present: 95, absent: 20 },
];

export default function AttendanceChart() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Weekly Attendance
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Present vs absent employees
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={attendanceData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="day" />
            <YAxis />

            <Tooltip />

            <Bar
              dataKey="present"
              name="Present"
              fill="#2563eb"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="absent"
              name="Absent"
              fill="#ef4444"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
