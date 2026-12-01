import { Users, UserCheck, UserX, Clock } from "lucide-react";

const stats = [
  {
    title: "Total Employees",
    value: "156",
    subtitle: "Registered employees",
    icon: Users,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  {
    title: "Present Today",
    value: "124",
    subtitle: "Employees present",
    icon: UserCheck,
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
  },
  {
    title: "Absent Today",
    value: "18",
    subtitle: "Employees absent",
    icon: UserX,
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
  },
  {
    title: "Late Arrivals",
    value: "14",
    subtitle: "Arrived after 9:30 AM",
    icon: Clock,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
  },
];

export default function Stats() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>

                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {item.value}
                </h2>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-lg ${item.iconBg}`}
              >
                <Icon className={`h-6 w-6 ${item.iconColor}`} />
              </div>
            </div>

            <p className="mt-4 text-sm text-gray-500">{item.subtitle}</p>
          </div>
        );
      })}
    </div>
  );
}
