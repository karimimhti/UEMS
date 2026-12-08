// src/components/dashboard/event/EventParticipantsModal.tsx

import { RefreshCw, Trash2, X } from "lucide-react";
import { useState } from "react";

import type {
  EventParticipantsResponse,
  EventWithCapacity,
  RegistrationWithUser,
} from "../../../api/event";

import { useAuthStore } from "../../../stores/authStore";

interface ParticipantsModalProps {
  event: EventWithCapacity;
  data: EventParticipantsResponse | null;
  isLoading: boolean;
  processingRegistrationId: number | null;
  onRemove: (registrationId: number) => void;
  onClose: () => void;
}

function formatNumber(value: number) {
  return value.toLocaleString("fa-IR");
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function EventParticipantsModal({
  event,
  data,
  isLoading,
  processingRegistrationId,
  onRemove,
  onClose,
}: ParticipantsModalProps) {
  const [activeTab, setActiveTab] = useState<"confirmed" | "waitlisted">(
    "confirmed",
  );

  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "admin";
  const hasEventStarted = new Date(event.start_time).getTime() <= Date.now();

  const participants: RegistrationWithUser[] =
    activeTab === "confirmed" ? data?.confirmed || [] : data?.waitlisted || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      dir="rtl"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[75vh] overflow-hidden bg-white rounded-md shadow-xl flex flex-col">
        <div className="flex items-start justify-between gap-4 p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-lg text-gray-800">
              شرکت‌ کنندگان رویداد
            </h2>

            <p className="text-sm text-gray-500 mt-1">{event.title}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 cursor-pointer flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 p-5 pb-0">
          <button
            type="button"
            onClick={() => setActiveTab("confirmed")}
            className={`p-3 rounded-md border text-sm transition ${
              activeTab === "confirmed"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 pointer-events-none"
                : "border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
            }`}
          >
            ثبت‌ نام قطعی
            <span className="block font-bold text-lg mt-1">
              {formatNumber(data?.confirmed.length || 0)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("waitlisted")}
            className={`p-3 rounded-md border text-sm transition ${
              activeTab === "waitlisted"
                ? "border-orange-200 bg-orange-50 text-orange-700 pointer-events-none"
                : "border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
            }`}
          >
            فهرست انتظار
            <span className="block font-bold text-lg mt-1">
              {formatNumber(data?.waitlisted.length || 0)}
            </span>
          </button>
        </div>

        <div className="overflow-y-auto min-h-[75vh] p-5">
          {isLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-gray-500">
              <RefreshCw size={19} className="animate-spin" />
              در حال دریافت اطلاعات...
            </div>
          ) : participants.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-600 text-sm">
                {activeTab === "confirmed"
                  ? "هنوز کسی در این رویداد ثبت‌ نام نکرده است."
                  : "فهرست انتظار خالی است."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-100 rounded-md">
              <table className="w-full text-sm text-right whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">شرکت‌ کننده</th>
                    {/* <th className="px-4 py-3 font-medium">ایمیل</th> */}
                    <th className="px-4 py-3 font-medium">شماره دانشجویی</th>
                    <th className="px-4 py-3 font-medium">زمان ثبت‌ نام</th>
                    {isAdmin && (
                      <th className="px-4 py-3 font-medium text-center">
                        عملیات
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {participants.map((registration) => {
                    const isRemoving =
                      processingRegistrationId === registration.id;

                    return (
                      <tr key={registration.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {registration.user.first_name}{" "}
                          {registration.user.last_name}
                        </td>

                        {/* <td className="px-4 py-3 text-gray-500" dir="ltr">
                          {registration.user.email}
                        </td> */}

                        <td className="px-4 py-3 text-gray-600">
                          {registration.user.student_number || "—"}
                        </td>

                        <td className="px-4 py-3 text-gray-500">
                          {formatDateTime(registration.created_at)}
                        </td>

                        {isAdmin && (
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => onRemove(registration.id)}
                              disabled={
                                hasEventStarted ||
                                processingRegistrationId !== null ||
                                isLoading
                              }
                              title={
                                hasEventStarted
                                  ? "امکان حذف شرکت‌ کنندگان رویداد شروع‌ شده وجود ندارد."
                                  : "حذف ثبت‌ نام"
                              }
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-xs border border-red-300 text-red-600 bg-white cursor-pointer hover:text-white hover:bg-red-600 disabled:opacity-50 disabled:cursor-default disabled:hover:bg-white disabled:hover:text-red-600 transition"
                            >
                              {isRemoving ? (
                                <RefreshCw size={15} className="animate-spin" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                              حذف
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
