// src/components/admin/UserStats.tsx

import type { LucideIcon } from "lucide-react";

export interface UserStat {
  title: string;
  value: number;
  icon: LucideIcon;
  bg: string;
  color: string;
}

interface UserStatsProps {
  statCards: UserStat[];
}

export default function UserStats({ statCards }: UserStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {statCards.map((item) => {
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
                  {item.value.toLocaleString("fa-IR")}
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
