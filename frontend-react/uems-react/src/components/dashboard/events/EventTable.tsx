// src/components/dashboard/event/EventTable.tsx

import {
  CalendarDays,
  CalendarSync,
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  MapPin,
  RefreshCw,
  Users,
} from "lucide-react";
import type { EventStatus, EventWithCapacity } from "../../../api/event";
import { useAuthStore } from "../../../stores/authStore";

interface EventsTableProps {
  events: EventWithCapacity[];
  total: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  processingEventId: number | null;
  onPageChange: (page: number) => void;
  onShowParticipants: (event: EventWithCapacity) => void;
  onEdit: (event: EventWithCapacity) => void;
  onCancel: (event: EventWithCapacity) => void;
}

const STATUS_LABELS: Record<EventStatus, string> = {
  upcoming: "در انتظار برگزاری",
  ongoing: "در حال برگزاری",
  completed: "برگزار شده",
  cancelled: "لغو شده",
};

const STATUS_STYLES: Record<EventStatus, string> = {
  upcoming: "bg-blue-50 text-blue-700",
  ongoing: "bg-green-50 text-green-700",
  completed: "bg-gray-100 text-gray-600",
  cancelled: "bg-red-50 text-red-700",
};

const formatNumber = (value: number) => value.toLocaleString("fa-IR");

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

function getEventStatus(event: EventWithCapacity): EventStatus {
  if (event.is_cancelled) return "cancelled";

  const now = new Date();
  const start = new Date(event.start_time);
  const end = new Date(event.end_time);

  if (now < start) return "upcoming";
  if (now < end) return "ongoing";

  return "completed";
}

export default function EventsTable({
  events,
  total,
  page,
  pageSize,
  isLoading,
  processingEventId,
  onPageChange,
  onShowParticipants,
  onEdit,
  onCancel,
}: EventsTableProps) {
  const totalPages = Math.ceil(total / pageSize);
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === "admin";

  return (
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">فهرست رویدادها</h2>

        <span className="text-sm text-gray-500">
          {formatNumber(total)} رویداد
        </span>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-gray-500">
          <RefreshCw size={20} className="animate-spin" />
          در حال دریافت اطلاعات...
        </div>
      ) : events.length === 0 ? (
        <div className="py-16 text-center flex flex-col items-center">
          <CalendarDays size={23} className="text-gray-500 mb-2" />
          <p className="text-gray-600 font-medium">رویدادی پیدا نشد</p>

          <p className="text-sm text-gray-400 mt-1">
            عبارت جست و جو یا فیلتر را تغییر دهید.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right whitespace-nowrap">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">رویداد</th>
                <th className="px-5 py-4 font-medium">دسته‌بندی</th>
                <th className="px-5 py-4 font-medium">زمان برگزاری</th>
                <th className="px-5 py-4 font-medium">محل برگزاری</th>
                <th className="px-5 py-4 font-medium">ظرفیت</th>
                <th className="px-5 py-4 font-medium">وضعیت</th>
                <th className="px-5 py-4 font-medium text-center">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {events.map((event) => {
                const status = getEventStatus(event);
                const isProcessing = processingEventId === event.id;
                const canModify =
                  status === "upcoming" &&
                  !event.is_cancelled &&
                  (isAdmin || event.organizer_id === currentUser?.id);

                return (
                  <tr key={event.id} className="hover:bg-gray-50/70 transition">
                    <td className="px-5 py-4 max-w-[260px]">
                      <p className="font-medium text-gray-800 truncate">
                        {event.title}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        برگزار کننده: {event.organizer.first_name}{" "}
                        {event.organizer.last_name}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {event.category}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Clock size={15} className="text-gray-400" />

                        <span className="font-medium">
                          {formatDate(event.start_time)}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        شروع: {formatTime(event.start_time)}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        پایان: {formatDate(event.end_time)} -{" "}
                        {formatTime(event.end_time)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-1.5 max-w-[180px]">
                        <MapPin size={15} className="text-gray-400 shrink-0" />

                        <span className="truncate">{event.location}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="min-w-[115px]">
                        <p className="text-gray-700">
                          {formatNumber(event.confirmed_count)} از{" "}
                          {formatNumber(event.capacity)}
                        </p>

                        <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{
                              width: `${Math.min(
                                100,
                                (event.confirmed_count /
                                  Math.max(event.capacity, 1)) *
                                  100,
                              )}%`,
                            }}
                          />
                        </div>

                        <p className="text-xs text-gray-400 mt-1">
                          {formatNumber(event.waitlisted_count)} نفر در انتظار
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}
                      >
                        {STATUS_LABELS[status]}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="مشاهده شرکت ‌کنندگان"
                          disabled={isProcessing}
                          onClick={() => onShowParticipants(event)}
                          className="w-9 h-9 flex cursor-pointer items-center justify-center rounded-md border border-gray-200 text-sky-600 hover:bg-sky-50 hover:border-sky-200 disabled:opacity-40 transition"
                        >
                          <Users size={17} />
                        </button>

                        {canModify ? (
                          <>
                            <button
                              type="button"
                              title="ویرایش رویداد"
                              disabled={isProcessing}
                              onClick={() => onEdit(event)}
                              className="w-9 h-9 flex cursor-pointer items-center justify-center rounded-md border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-200 disabled:opacity-40 transition"
                            >
                              <Edit3 size={17} />
                            </button>

                            <button
                              type="button"
                              title="لغو رویداد"
                              disabled={isProcessing}
                              onClick={() => onCancel(event)}
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 transition cursor-pointer"
                            >
                              {isProcessing ? (
                                <CalendarSync
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <CalendarX2 size={17} />
                              )}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              title="ویرایش رویداد غیرفعال است"
                              disabled
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-200 text-gray-300 bg-gray-50 cursor-default"
                            >
                              <Edit3 size={17} />
                            </button>

                            <button
                              type="button"
                              title="لغو رویداد غیرفعال است"
                              disabled
                              className="w-9 h-9 flex items-center justify-center rounded-md border border-gray-200  text-gray-300 bg-gray-50 cursor-default"
                            >
                              <CalendarX2 size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            صفحه {formatNumber(page + 1)} از {formatNumber(totalPages)}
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
