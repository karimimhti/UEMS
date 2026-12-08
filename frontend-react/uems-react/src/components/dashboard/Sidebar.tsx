// src/components/dashboard/Sidebar.tsx

import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { dashboardMenu, type UserRole } from "../../config/dashboardMenu";

interface SidebarProps {
  role: UserRole;
  userName: string;
  onLogout: () => void;
}

export default function Sidebar({ role, userName, onLogout }: SidebarProps) {
  const menuItems = dashboardMenu[role];

  return (
    <aside className="w-62 min-h-screen bg-white border-l border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-20 px-6 flex items-center gap-3 border-b border-gray-100">
        {/* <div className="w-10 h-10 bg-blue-900 rounded-md flex items-center justify-center">
          <CalendarDays className="text-white" size={20} />
        </div> */}

        <div className="flex flex-col gap-1">
          {/* <h1 className="font-bold text-gray-900 text-lg">UEMS</h1> */}
          <h1 className="text-sm font-bold text-black">
            سامانه مدیریت رویدادهای دانشگاه
          </h1>
          <p className="text-xs text-gray-600">نسخه 1.0.0</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-2 space-y-1">
        <p className="text-xs font-semibold text-gray-400 px-3 mb-4">
          منوی اصلی
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700 pointer-events-none"
                    : "text-gray-600 hover:bg-gray-50 hover:text-black cursor-pointer"
                }`
              }
            >
              <Icon size={19} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut size={19} />
          خروج از حساب کاربری
        </button>
      </div>
    </aside>
  );
}
