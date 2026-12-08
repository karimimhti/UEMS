// src/components/admin/UserTable.tsx

import {
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserSearch,
  UserShield,
  UserX,
} from "lucide-react";

import type { AdminUser, UserRole } from "../../../api/admin";

const ROLE_LABELS: Record<UserRole, string> = {
  student: "دانشجو",
  organizer: "برگزار کننده",
  admin: "مدیر سیستم",
};

const ROLE_STYLES: Record<UserRole, string> = {
  student: "bg-blue-50 text-blue-700",
  organizer: "bg-purple-50 text-purple-700",
  admin: "bg-amber-50 text-amber-700",
};

interface UserTableProps {
  users: AdminUser[];
  currentUserId?: number;
  processingUserId: number | null;
  isLoading: boolean;
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onAction: (type: "role" | "active", user: AdminUser) => void;
}

export default function UserTable({
  users,
  currentUserId,
  processingUserId,
  isLoading,
  total,
  page,
  totalPages,
  onPageChange,
  onAction,
}: UserTableProps) {
  const formatDateTime = (date: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsedDate);
  };

  return (
    <div className="bg-white border border-dashed border-gray-200 rounded-md overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">فهرست کاربران</h2>

        <span className="text-sm text-gray-500">
          {total.toLocaleString("fa-IR")} کاربر
        </span>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-gray-500">
          در حال دریافت اطلاعات...
        </div>
      ) : users.length === 0 ? (
        <div className="py-16 text-center flex flex-col items-center">
          <UserSearch size={23} className="text-gray-500 mb-2" />
          <p className="text-gray-600 font-medium">کاربری پیدا نشد</p>

          <p className="text-sm text-gray-400 mt-1">
            عبارت جست و جو یا فیلتر را تغییر دهید.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">کاربر</th>
                {/* <th className="px-5 py-4 font-medium">شماره دانشجویی</th> */}
                <th className="px-5 py-4 font-medium">کد ملی</th>
                <th className="px-5 py-4 font-medium">شماره تلفن</th>
                <th className="px-5 py-4 font-medium">اطلاعات آموزشی</th>
                <th className="px-5 py-4 font-medium">نقش</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium">تاریخ و ساعت عضویت</th>
                <th className="px-5 py-4 font-medium text-center">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {users.map((user) => {
                const isAdmin = user.role === "admin";
                const isSelf = user.id === currentUserId;
                const isProtected = isAdmin || isSelf;
                const isProcessing = processingUserId === user.id;

                return (
                  <tr key={user.id} className="hover:bg-gray-50/70 transition">
                    {/* User */}
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-gray-800">
                          {user.first_name} {user.last_name}
                        </p>

                        <p className="text-[13px] text-gray-500 mt-1" dir="ltr">
                          {user.email}
                        </p>
                      </div>
                    </td>

                    {/* Student Number */}
                    {/* <td className="px-5 py-4 text-gray-700 text-[13px]">
                      {isAdmin ? (
                        <span className="text-gray-400">ثبت نشده</span>
                      ) : (
                        user.student_number || "ثبت نشده"
                      )}
                    </td> */}

                    {/* National Code */}
                    <td className="px-5 py-4 text-gray-700 text-[13px]">
                      {user.national_code || "ثبت نشده"}
                    </td>

                    {/* National Code */}
                    <td className="px-5 py-4 text-gray-700 text-[13px]">
                      {user.phone_number || "ثبت نشده"}
                    </td>

                    {/* Faculty & Major */}
                    <td className="px-5 py-4">
                      {isAdmin ? (
                        <span className="text-[13px] text-gray-400">
                          ثبت نشده
                        </span>
                      ) : (
                        <div className="space-y-1.5 text-[13px]">
                          <p className="text-gray-700">
                            <span className="text-gray-400">دانشکده:</span>{" "}
                            {user.faculty || "ثبت نشده"}
                          </p>

                          <p className="text-gray-700">
                            <span className="text-gray-400">رشته:</span>{" "}
                            {user.field_of_study || "ثبت نشده"}
                          </p>
                        </div>
                      )}
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-[13px] ${ROLE_STYLES[user.role]}`}
                      >
                        {ROLE_LABELS[user.role]}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] ${
                          user.is_active
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {/* <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            user.is_active ? "bg-green-500" : "bg-red-500"
                          }`}
                        /> */}

                        {user.is_active ? "فعال" : "غیرفعال"}
                      </span>
                    </td>

                    {/* Created at */}
                    <td className="px-5 py-4 text-gray-500 text-[13px]">
                      {formatDateTime(user.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title={
                            isProtected
                              ? "تغییر نقش برای این حساب مجاز نیست"
                              : "تغییر نقش"
                          }
                          disabled={isProtected || isProcessing}
                          onClick={() => onAction("role", user)}
                          className="w-9 h-9 flex items-center justify-center rounded-md disabled:hover:bg-white border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-200 disabled:cursor-default transition cursor-pointer disabled:border-gray-200 disabled:text-gray-300"
                        >
                          <UserShield size={17} />
                        </button>

                        <button
                          type="button"
                          title={
                            isProtected
                              ? "تغییر وضعیت برای این حساب مجاز نیست"
                              : user.is_active
                                ? "غیرفعال کردن"
                                : "فعال کردن"
                          }
                          disabled={isProtected || isProcessing}
                          onClick={() => onAction("active", user)}
                          className={`w-9 h-9 flex items-center justify-center rounded-md border border-orange-200 text-orange-600 hover:bg-orange-50 disabled:hover:bg-white transition disabled:cursor-default cursor-pointer disabled:border-gray-200  disabled:text-gray-300`}
                        >
                          {user.is_active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>

                        {/* <button
                          type="button"
                          title={
                            isProtected ? "حذف این حساب مجاز نیست" : "حذف کاربر"
                          }
                          disabled={isProtected || isProcessing}
                          onClick={() => onAction("delete", user)}
                          className="w-9 h-9 flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-default transition cursor-pointer  disabled:border-gray-200 disabled:text-gray-400"
                        >
                          <Trash2 size={17} />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-gray-100">
          <p className="text-[13px] text-gray-500">
            صفحه {(page + 1).toLocaleString("fa-IR")} از{" "}
            {totalPages.toLocaleString("fa-IR")}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => onPageChange(page - 1)}
              className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default transition"
            >
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-default transition"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
