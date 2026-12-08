// src/components/admin/UserActionModal.tsx

// src/components/dashboard/admin/UserActionModal.tsx

import { LoaderCircle, X } from "lucide-react";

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

const MODAL_COLORS = {
  red: {
    icon: "bg-red-50 text-red-600",
    button: "bg-red-600 hover:bg-red-700 focus:ring-red-100",
  },
  blue: {
    icon: "bg-blue-50 text-blue-600",
    button: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-100",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600",
    button: "bg-amber-500 hover:bg-amber-600 focus:ring-amber-100",
  },
  green: {
    icon: "bg-green-50 text-green-600",
    button: "bg-green-600 hover:bg-green-700 focus:ring-green-100",
  },
} as const;

export type UserActionType = "role" | "active" | "delete";

interface UserActionModalProps {
  user: AdminUser;
  type: UserActionType;
  isProcessing: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function UserActionModal({
  user,
  type,
  isProcessing,
  error,
  onClose,
  onConfirm,
}: UserActionModalProps) {
  const isDelete = type === "delete";
  const isRole = type === "role";

  const newRole: "student" | "organizer" =
    user.role === "student" ? "organizer" : "student";

  const title = isDelete
    ? "حذف کاربر"
    : isRole
      ? "تغییر نقش کاربر"
      : user.is_active
        ? "غیرفعال کردن حساب"
        : "فعال کردن حساب";

  const description = isDelete
    ? "آیا از حذف این کاربر اطمینان دارید؟ این عملیات قابل بازگشت نیست."
    : isRole
      ? "با تایید این عملیات، نقش کاربر تغییر خواهد کرد."
      : user.is_active
        ? "با غیرفعال کردن حساب، دسترسی کاربر به سامانه محدود خواهد شد."
        : "با فعال کردن حساب، دسترسی کاربر به سامانه برقرار خواهد شد.";

  const confirmLabel = isDelete
    ? "بله، حذف شود"
    : isRole
      ? "تایید تغییر نقش"
      : user.is_active
        ? "غیرفعال کردن حساب"
        : "فعال کردن حساب";

  const color = isDelete
    ? "red"
    : isRole
      ? "blue"
      : user.is_active
        ? "amber"
        : "green";

  const styles = MODAL_COLORS[color];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isProcessing) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-action-modal-title"
        className="w-full max-w-md bg-white rounded-md shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3
            id="user-action-modal-title"
            className="font-semibold text-gray-800"
          >
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            aria-label="بستن"
            className="p-1.5 rounded-md cursor-pointer text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="flex flex-col items-right text-right">
            {/* <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${styles.icon}`}
            >
              <ModalIcon size={26} />
            </div> */}

            {/* <h4 className="font-semibold text-gray-800 mt-4">
              {user.first_name} {user.last_name}
            </h4>

            <p className="text-sm text-gray-500 mt-1" dir="ltr">
              {user.email}
            </p> */}

            <p className="text-sm text-gray-600 leading-7 text-right">
              {description}
            </p>
          </div>

          {/* Role Information */}
          {isRole && (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="bg-white border border-gray-200 rounded-md p-3 text-center">
                <p className="text-xs text-gray-500 mb-2">نقش فعلی</p>

                <span
                  className={`inline-flex px-3 py-1 border border-gray-200 bg-blue-50 rounded-md text-xs font-medium ${ROLE_STYLES[user.role]}`}
                >
                  {ROLE_LABELS[user.role]}
                </span>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-md p-3 text-center">
                <p className="text-xs text-gray-500 mb-2">نقش جدید</p>

                <span
                  className={`inline-flex bg-white border border-blue-100 px-3 py-1 rounded-md text-xs font-medium ${ROLE_STYLES[newRole]}`}
                >
                  {ROLE_LABELS[newRole]}
                </span>
              </div>
            </div>
          )}

          {/* Active Information */}
          {/* {isActive && (
            <div className="mt-5 bg-gray-50 border border-gray-200 rounded-md p-3 flex items-center justify-between">
              <span className="text-sm text-gray-600">وضعیت فعلی حساب</span>

              <span
                className={`text-xs font-medium px-3 py-1 rounded-full ${
                  user.is_active
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {user.is_active ? "فعال" : "غیرفعال"}
              </span>
            </div>
          )} */}

          {/* Delete Warning */}
          {/* {isDelete && (
            <div className="mt-5 bg-red-50 border border-red-100 rounded-md p-3">
              <p className="text-xs text-red-700 leading-6">
                توجه: پس از حذف، امکان بازگردانی حساب کاربری وجود ندارد.
              </p>
            </div>
          )} */}

          {/* Error */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 p-5 bg-gray-50 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 px-4 py-2.5 disabled:cursor-default rounded-md border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-100 transition disabled:opacity-50 cursor-pointer"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-white text-sm font-medium transition focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-default cursor-pointer ${styles.button}`}
          >
            {isProcessing ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                در حال انجام...
              </>
            ) : (
              <>
                {/* <Check size={17} /> */}
                {confirmLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
