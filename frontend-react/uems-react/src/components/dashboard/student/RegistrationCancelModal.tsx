// src/components/dashboard/student/EventFilters.tsx

import { LoaderCircle, X } from "lucide-react";

interface RegistrationCancelModalProps {
  eventTitle: string;
  isProcessing: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function RegistrationCancelModal({
  eventTitle,
  isProcessing,
  error,
  onClose,
  onConfirm,
}: RegistrationCancelModalProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      dir="rtl"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isProcessing) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-cancel-modal-title"
        className="w-full max-w-md overflow-hidden rounded-md bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h3
            id="registration-cancel-modal-title"
            className="font-semibold text-gray-800"
          >
            لغو ثبت‌ نام
          </h3>

          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            aria-label="بستن"
            className="cursor-pointer rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm leading-7 text-gray-600">
            آیا از لغو ثبت‌ نام در رویداد
            <strong className="mx-1 text-gray-800">«{eventTitle}»</strong>
            اطمینان دارید؟
          </p>

          <p className="mt-2 text-sm leading-7 text-gray-500">
            در صورت لغو ثبت‌ نام قطعی، اولین دانشجوی صف انتظار به‌صورت خودکار
            جایگزین شما خواهد شد.
          </p>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-gray-100 bg-gray-50 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 cursor-pointer rounded-md border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isProcessing ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                در حال لغو...
              </>
            ) : (
              "بله، لغو شود"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
