// src/components/dashboard/DashboardLayout.tsx

import { useState } from "react";
import { Outlet } from "react-router-dom";

import Footer from "../components/dashboard/Footer";
import Navbar from "../components/dashboard/Navbar";
import Sidebar from "../components/dashboard/Sidebar";

import { X } from "lucide-react";
import type { UserRole } from "../config/dashboardMenu";

interface DashboardLayoutProps {
  role: UserRole;
  userName: string;
  phone_number: string;
  onLogout: () => void;
}

const roleTitles = {
  student: "دانشجو",
  organizer: "برگزار کننده",
  admin: "مدیر",
};

export default function DashboardLayout({
  role,
  userName,
  phone_number,
  onLogout,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div dir="rtl" className="h-screen bg-gray-100 flex overflow-hidden">
      <div className="hidden lg:block shrink-0 h-full overflow-y-auto">
        <Sidebar
          role={role}
          userName={userName}
          onLogout={onLogout}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-200 ${
          sidebarOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none"
        }`}
      >
        <button
          type="button"
          aria-label="بستن منو"
          onClick={() => setSidebarOpen(false)}
          className="absolute inset-0 w-full h-full bg-black/40"
        />

        <div
          className={`absolute top-0 right-0 h-full w-62 bg-white shadow-xl transition-transform duration-200 ease-in-out ${
            sidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <Sidebar
            role={role}
            userName={userName}
            onLogout={onLogout}
            onClose={() => setSidebarOpen(false)}
          />

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 left-3 hover:bg-gray-100 rounded-md p-2 transition text-gray-500 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col h-full">
        <Navbar
          userName={userName}
          roleTitle={roleTitles[role]}
          phone_number={phone_number}
          onLogout={onLogout}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 min-h-0 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
