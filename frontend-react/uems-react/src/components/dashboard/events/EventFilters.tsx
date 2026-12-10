// src/components/dashboard/event/EventFilter.tsx

import { Search } from "lucide-react";

import type { EventCategory, EventStatus } from "../../../api/event";

interface EventFiltersProps {
  search: string;
  categoryFilter: EventCategory | "";
  statusFilter: EventStatus | "";
  mineOnly: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: EventCategory | "") => void;
  onStatusChange: (value: EventStatus | "") => void;
  onMineOnlyChange: (value: boolean) => void;
}

const CATEGORIES: EventCategory[] = [
  "کارگاه",
  "سمینار",
  "مسابقه",
  "بازدید علمی",
  "سایر",
];

const STATUS_LABELS: Record<EventStatus, string> = {
  upcoming: "در انتظار برگزاری",
  ongoing: "در حال برگزاری",
  completed: "برگزار شده",
  cancelled: "لغو شده",
};

export default function EventFilters({
  search,
  categoryFilter,
  statusFilter,
  mineOnly,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onMineOnlyChange,
}: EventFiltersProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative col-span-1 sm:col-span-2 lg:col-span-2 min-w-0">
          <Search
            size={19}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جست و جو بر اساس عنوان یا محل برگزاری..."
            className="w-full pr-10 pl-4 py-2.5 rounded-md border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
          />
        </div>

        <select
          value={mineOnly ? "mine" : "all"}
          onChange={(e) => onMineOnlyChange(e.target.value === "mine")}
          className="w-full min-w-0 px-4 py-2.5 rounded-md cursor-pointer border border-gray-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="all">همه رویداد ها</option>
          <option value="mine">رویدادهای من</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) =>
            onCategoryChange(e.target.value as EventCategory | "")
          }
          className="w-full min-w-0 px-4 py-2.5 rounded-md cursor-pointer border border-gray-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">همه دسته‌ بندی‌ ها</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as EventStatus | "")}
          className="w-full min-w-0 px-4 py-2.5 rounded-md cursor-pointer border border-gray-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">همه وضعیت‌ ها</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
