// src/components/dashboard/Navbar.tsx

import { ChevronDown, LogOut, Menu, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

interface NavbarProps {
  userName: string;
  roleTitle: string;
  phone_number: string;
  onLogout: () => void;
  onMenuClick?: () => void;
}

export default function Navbar({
  userName,
  roleTitle,
  phone_number,
  onLogout,
  onMenuClick,
}: NavbarProps) {
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const dateParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(now);

  const getPart = (type: string) =>
    dateParts.find((part) => part.type === type)?.value ?? "";

  const persianDate = `${getPart("weekday")} ${getPart("day")} ${getPart("month")} ${getPart("year")}،`;

  const timeParts = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const getTimePart = (type: string) =>
    timeParts.find((part) => part.type === type)?.value ?? "";

  const persianTime = `ساعت ${getTimePart("hour")}:${getTimePart("minute")}`;

  return (
    <header className="min-h-20 bg-white border-b border-gray-200 px-4 md:px-8 flex items-center justify-between gap-4">
      {/* Right Section */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-md cursor-pointer transition"
          aria-label="باز کردن منو"
        >
          <Menu size={21} />
        </button>

        <div>
          <h2 className="text-base font-bold text-gray-800">پنل مدیریت</h2>

          <div className="flex items-center gap-2 mt-1 text-[13px] text-gray-500">
            <span>{persianDate}</span>
            <span>{persianTime}</span>
          </div>
        </div>
      </div>

      {/* Left Section - User Dropdown */}
      <div className="relative" ref={userMenuRef}>
        <button
          type="button"
          onClick={() => setIsUserMenuOpen((prev) => !prev)}
          className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-md bg-blue-100/70 text-blue-700 flex items-center justify-center font-semibold shrink-0">
            {userName
              ?.trim()
              .split(/\s+/)
              .map((word) => word.charAt(0))
              .join("")}
          </div>

          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-gray-800">{userName}</p>
            <p className="text-xs text-gray-400">{roleTitle}</p>
          </div>

          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform ${
              isUserMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isUserMenuOpen && (
          <div className="absolute left-0 top-full mt-[0.7rem] w-48 bg-white border border-t-0 border-gray-200 rounded-md rounded-t-none shadow-xs z-50">
            {/* <div className="px-4 py-2.5">
              <p className="text-sm font-semibold text-gray-800">{userName}</p>
              <p className="text-[13px] text-gray-500 mt-1 text-left">
                {phone_number}
              </p>
            </div> */}

            <button
              type="button"
              onClick={() => {
                setIsUserMenuOpen(false);
                navigate("/dashboard/profile");
              }}
              className="w-full flex border-t border-gray-200/80 cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <UserRound size={17} />
              حساب کاربری من
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center border-t border-gray-200/80 cursor-pointer gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={17} />
              خروج از حساب
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
