// src/components/dashboard/student/my-events/MyEventsSummary.tsx

import { CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import type { ReactNode } from "react";

interface MyEventsSummaryProps {
  total: number;
  confirmed: number;
  waitlisted: number;
}

interface SummaryCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  color: "blue" | "green" | "amber";
}

function SummaryCard({ title, value, icon, color }: SummaryCardProps) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-md border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{title}</span>

        <span className={`rounded-md p-2 ${colors[color]}`}>{icon}</span>
      </div>

      <p className="text-lg font-semibold text-gray-800 mt-3">
        {value.toLocaleString("fa-IR")}
      </p>
    </div>
  );
}

export default function MyEventsSummary({
  total,
  confirmed,
  waitlisted,
}: MyEventsSummaryProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryCard
        title="مجموع ثبت‌ نام‌ ها"
        value={total}
        icon={<CalendarDays size={21} />}
        color="blue"
      />

      <SummaryCard
        title="ثبت‌ نام قطعی"
        value={confirmed}
        icon={<CheckCircle2 size={21} />}
        color="green"
      />

      <SummaryCard
        title="صف انتظار"
        value={waitlisted}
        icon={<Clock3 size={21} />}
        color="amber"
      />
    </div>
  );
}
