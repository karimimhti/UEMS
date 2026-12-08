// src/components/dashboard/event/EventCancelModal.tsx

import { LoaderCircle, X } from "lucide-react";

import type { EventWithCapacity } from "../../../api/event";

interface EventCancelModalProps {
  event: EventWithCapacity;
  isProcessing: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function EventCancelModal({
  event,
  isProcessing,
  error,
  onClose,
  onConfirm,
}: EventCancelModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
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
        aria-labelledby="event-cancel-modal-title"
        className="w-full max-w-md bg-white rounded-md shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3
            id="event-cancel-modal-title"
            className="font-semibold text-gray-800"
          >
            لغو رویداد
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
          <div className="flex items-start gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 leading-7">
                آیا از لغو این رویداد اطمینان دارید؟ پس از تأیید، وضعیت رویداد
                به «لغو شده» تغییر خواهد کرد.
              </p>
            </div>
          </div>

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
            className="flex-1 px-4 py-2.5 rounded-md border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-default cursor-pointer"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-red-100 disabled:opacity-60 disabled:cursor-default cursor-pointer"
          >
            {isProcessing ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                در حال لغو...
              </>
            ) : (
              <>بله، لغو شود</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
