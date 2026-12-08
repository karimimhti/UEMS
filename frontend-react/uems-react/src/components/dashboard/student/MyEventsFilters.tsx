// src/components/dashboard/student/my-events/MyEventsFilters.tsx

import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

export type FilterType = "all" | "confirmed" | "waitlisted";

interface MyEventsFiltersProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  total: number;
  confirmed: number;
  waitlisted: number;
  loading: boolean;
  onRefresh: () => void;
}

interface FilterButtonProps {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}

function FilterButton({ active, children, onClick }: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition border  ${
        active
          ? "border-blue-700 bg-blue-700 text-white pointer-events-none"
          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50 cursor-pointer"
      }`}
    >
      {children}
    </button>
  );
}

export default function MyEventsFilters({
  filter,
  onFilterChange,
  total,
  confirmed,
  waitlisted,
  loading,
  onRefresh,
}: MyEventsFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterButton
        active={filter === "all"}
        onClick={() => onFilterChange("all")}
      >
        همه
        {/* ({total.toLocaleString("fa-IR")}) */}
      </FilterButton>

      <FilterButton
        active={filter === "confirmed"}
        onClick={() => onFilterChange("confirmed")}
      >
        قطعی
        {/* ({confirmed.toLocaleString("fa-IR")}) */}
      </FilterButton>

      <FilterButton
        active={filter === "waitlisted"}
        onClick={() => onFilterChange("waitlisted")}
      >
        صف انتظار
        {/* ({waitlisted.toLocaleString("fa-IR")}) */}
      </FilterButton>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="mr-auto flex items-center text-sm justify-center gap-2 px-4 py-2 rounded-md cursor-pointer border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
      >
        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        بروزرسانی
      </button>
    </div>
  );
}
