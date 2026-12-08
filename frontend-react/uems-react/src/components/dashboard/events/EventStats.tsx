// src/components/dashboard/event/EventState.tsx

import {
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CalendarSync,
  CalendarX2,
} from "lucide-react";

export interface EventStatsData {
  total: number;
  upcoming: number;
  ongoing: number;
  completed: number;
  cancelled: number;
}

interface EventStatsProps {
  stats: EventStatsData;
}

const formatNumber = (value: number) => value.toLocaleString("fa-IR");

export default function EventStats({ stats }: EventStatsProps) {
  const items = [
    {
      title: "کل رویداد ها",
      value: stats.total,
      icon: CalendarDays,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "در انتظار برگزاری",
      value: stats.upcoming,
      icon: CalendarClock,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "در حال برگزاری",
      value: stats.ongoing,
      icon: CalendarSync,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "برگزار شده",
      value: stats.completed,
      icon: CalendarCheck2,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "لغو شده",
      value: stats.cancelled,
      icon: CalendarX2,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="bg-white border border-gray-200 rounded-md p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>

                <p className="text-lg font-semibold text-gray-800 mt-3">
                  {formatNumber(item.value)}
                </p>
              </div>

              <div
                className={`w-10 h-10 rounded-md flex items-center justify-center ${item.bg}`}
              >
                <Icon size={21} className={item.color} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
