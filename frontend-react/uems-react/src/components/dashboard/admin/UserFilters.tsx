// src/components/admin/UserFilters.tsx

import { Search } from "lucide-react";
import type { UserRole } from "../../../api/admin";

interface UserFiltersProps {
  search: string;
  roleFilter: UserRole | "";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: UserRole | "") => void;
}

export default function UserFilters({
  search,
  roleFilter,
  onSearchChange,
  onRoleChange,
}: UserFiltersProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جست و جو بر اساس نام، ایمیل یا شماره دانشجویی..."
            className="w-full md:w-92 pr-10 pl-4 py-2.5 rounded-md border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => onRoleChange(e.target.value as UserRole | "")}
          className="md:w-52 px-4 py-2.5 rounded-md cursor-pointer border border-gray-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">همه نقش‌ها</option>
          <option value="student">دانشجو</option>
          <option value="organizer">برگزار کننده</option>
          <option value="admin">مدیر سیستم</option>
        </select>
      </div>
    </div>
  );
}
