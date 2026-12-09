// src/config/dashboardMenu.ts

import {
  CalendarCog,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  UserCog2,
} from "lucide-react";

import type { ElementType } from "react";

export type UserRole = "student" | "organizer" | "admin";

export interface DashboardMenuItem {
  title: string;
  path: string;
  icon: ElementType;
}

export const dashboardMenu: Record<UserRole, DashboardMenuItem[]> = {
  student: [
    {
      title: "داشبورد",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "رویدادهای آینده",
      path: "/dashboard/events",
      icon: CalendarDays,
    },
    {
      title: "ثبت‌ نام‌ های من",
      path: "/dashboard/my-events",
      icon: ClipboardList,
    },
  ],

  organizer: [
    {
      title: "داشبورد",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "مدیریت رویداد ها",
      path: "/dashboard/events",
      icon: CalendarCog,
    },
  ],

  admin: [
    {
      title: "داشبورد",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "مدیریت کاربران",
      path: "/dashboard/users",
      icon: UserCog2,
    },
    {
      title: "مدیریت رویداد ها",
      path: "/dashboard/events",
      icon: CalendarCog,
    },
  ],
};

export const roleTitles: Record<UserRole, string> = {
  student: "دانشجو",
  organizer: "برگزار کننده",
  admin: "مدیر سیستم",
};
