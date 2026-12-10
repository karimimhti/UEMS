// src/pages/dashboard/ProfilePage.tsx

import {
  Fingerprint,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import type { ReactNode } from "react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useAuthStore } from "../../stores/authStore";

const roleTitles = {
  student: "دانشجو",
  organizer: "برگزار کننده",
  admin: "مدیر سیستم",
};

export default function ProfilePage() {
  useDocumentTitle("پروفایل من");
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return (
      <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        اطلاعات کاربری در دسترس نیست.
      </div>
    );
  }

  const fullName = `${user.first_name} ${user.last_name}`;

  const roleTitle =
    roleTitles[user.role as keyof typeof roleTitles] ?? user.role;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-lg font-bold text-gray-800">پروفایل من</h1>
        <p className="mt-1 text-sm text-gray-500">
          اطلاعات حساب کاربری خود را مشاهده کنید.
        </p>
      </div>

      <section className="overflow-hidden rounded-md border border-gray-200 bg-white">
        {/* <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800">{fullName}</h2>
          <p className="mt-1 text-sm text-gray-500">{roleTitle}</p>
        </div> */}

        <div className="divide-y divide-gray-100">
          <ProfileRow
            icon={<UserRound size={18} />}
            label="نام و نام خانوادگی"
            value={fullName}
          />

          <ProfileRow
            icon={<Phone size={18} />}
            label="شماره تلفن"
            value={user.phone_number}
          />

          <ProfileRow
            icon={<Mail size={18} />}
            label="آدرس ایمیل"
            value={user.email}
          />

          <ProfileRow
            icon={<Fingerprint size={18} />}
            label="شماره ملی"
            value={user.national_code}
          />

          <ProfileRow
            icon={<GraduationCap size={18} />}
            label="شماره دانشجویی"
            value={user.student_number}
          />

          <ProfileRow
            icon={<ShieldCheck size={18} />}
            label="نقش کاربری"
            value={roleTitle}
          />
        </div>
      </section>
    </div>
  );
}

interface ProfileRowProps {
  icon: ReactNode;
  label: string;
  value: string | number | null | undefined;
}

function ProfileRow({ icon, label, value }: ProfileRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="flex items-center gap-2 text-gray-400">
        {/* {icon} */}
        <span className="text-xs">{label}</span>
      </div>

      <p className="break-all text-sm font-medium text-gray-800">
        {value || "ثبت نشده"}
      </p>
    </div>
  );
}
