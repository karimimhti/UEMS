// src/pages/dashboard/DashboardPage.tsx

import { CalendarDays, CheckCircle2, ClipboardList, Users } from "lucide-react";

import { type UserRole } from "../../config/dashboardMenu";

interface DashboardPageProps {
  role: UserRole;
  userName: string;
  email: string;
}

export default function DashboardPage() {
  const stats = [
    {
      title: "رویدادهای فعال",
      value: "12",
      icon: CalendarDays,
    },
    {
      title: "تعداد کاربران",
      value: "245",
      icon: Users,
    },
    {
      title: "ثبت‌ نام‌ها",
      value: "86",
      icon: ClipboardList,
    },
    {
      title: "ثبت‌ نام‌های تأیید شده",
      value: "72",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-gray-800">سلام، خوش آمدید!</h1>

          <p className="text-sm text-gray-500 mt-1">
            سامانه مدیریت رویداد های دانشگاه
          </p>
        </div>
      </div>
      {/* Welcome */}
      {/* <div>
        <h1 className="text-xl font-bold text-gray-900">سلام، {userName}</h1>

        <p className="text-sm text-gray-500 mt-2">
          به پنل {roleTitles[role]} سامانه UEMS خوش آمدید.
        </p>
      </div> */}

      {/* Statistics */}
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white border border-gray-200 rounded-md p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>

                  <p className="text-2xl font-bold text-gray-900 mt-3">
                    {stat.value}
                  </p>
                </div>

                <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-md flex items-center justify-center">
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div> */}

      {/* Recent Activity */}
      {/* <div className="bg-white border border-gray-200 rounded-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900">فعالیت‌های اخیر</h2>

          <button className="text-sm text-blue-700 hover:text-blue-800">
            مشاهده همه
          </button>
        </div>

        <div className="text-sm text-gray-400 text-center py-12">
          هنوز فعالیتی برای نمایش وجود ندارد.
        </div>
      </div> */}
    </div>
  );
}
