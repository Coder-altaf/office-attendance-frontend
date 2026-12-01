const employees = [
  {
    id: "EMP001",
    name: "Rahul Kumar",
    department: "IT",
    checkIn: "09:05 AM",
    checkOut: "06:00 PM",
    status: "Present",
  },
  {
    id: "EMP002",
    name: "Priya Sharma",
    department: "HR",
    checkIn: "09:45 AM",
    checkOut: "06:10 PM",
    status: "Late",
  },
  {
    id: "EMP003",
    name: "Amit Singh",
    department: "Finance",
    checkIn: "--",
    checkOut: "--",
    status: "Absent",
  },
  {
    id: "EMP004",
    name: "Neha Verma",
    department: "Marketing",
    checkIn: "09:15 AM",
    checkOut: "--",
    status: "Present",
  },
];

export default function AttendanceTable() {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b p-5">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Attendance
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Today's employee attendance
          </p>
        </div>

        <button className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
          View All
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-5 py-3">Employee</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Check In</th>
              <th className="px-5 py-3">Check Out</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {employees.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">{employee.name}</p>
                  <p className="text-xs text-gray-500">{employee.id}</p>
                </td>

                <td className="px-5 py-4 text-gray-600">
                  {employee.department}
                </td>

                <td className="px-5 py-4 text-gray-600">{employee.checkIn}</td>

                <td className="px-5 py-4 text-gray-600">{employee.checkOut}</td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      employee.status === "Present"
                        ? "bg-green-100 text-green-700"
                        : employee.status === "Late"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {employee.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
