// src/components/dashboard/student/my-events/RegistrationCard.tsx

import {
  ArrowLeft,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  Clock,
  Clock3,
  MapPin,
  RefreshCw,
  XCircle,
} from "lucide-react";

import type { MyRegistration } from "../../../api/registrations";

interface RegistrationCardProps {
  registration: MyRegistration;
  processing: boolean;
  onCancel: () => void;
  onView: () => void;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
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

export default function RegistrationCard({
  registration,
  processing,
  onCancel,
  onView,
}: RegistrationCardProps) {
  const event = registration.event;

  const now = Date.now();

  const startTime = new Date(event.start_time).getTime();
  const endTime = new Date(event.end_time).getTime();

  const eventStatus = event.is_cancelled
    ? {
        label: "لغو شده",
        className: "bg-red-50 text-red-700",
        icon: <XCircle size={14} />,
      }
    : now < startTime
      ? {
          label: "در انتظار برگزاری",
          className: "bg-blue-50 text-blue-700",
          icon: <Clock3 size={14} />,
        }
      : now < endTime
        ? {
            label: "در حال برگزاری",
            className: "bg-sky-50 text-sky-700",
            icon: <CheckCircle2 size={14} />,
          }
        : {
            label: "پایان‌ یافته",
            className: "bg-gray-100 text-gray-600",
            icon: <CheckCircle2 size={14} />,
          };

  const hasStarted = now >= startTime;
  const canCancel = !event.is_cancelled && !hasStarted;

  const isConfirmed = registration.status === "confirmed";

  return (
    <article className="bg-white border border-gray-200 rounded-md p-5 hover:scale-[102%] transition-all">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {event.category}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium ${
                  isConfirmed
                    ? "bg-green-50 text-green-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {/* {isConfirmed ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Clock3 size={14} />
                )} */}

                {isConfirmed ? "ثبت‌ نام قطعی" : "صف انتظار"}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium ${eventStatus.className}`}
              >
                {/* {eventStatus.icon} */}
                {eventStatus.label}
              </span>
            </div>

            <h2 className="mb-4 text-lg font-bold text-gray-800">
              {event.title}
            </h2>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 flex-col gap-2">
            <button
              type="button"
              onClick={onView}
              className="flex h-10 items-center cursor-pointer justify-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50"
            >
              جزئیات
              <ArrowLeft size={15} />
            </button>

            {canCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={processing}
                className="flex h-10 items-center cursor-pointer justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {processing ? (
                  <RefreshCw size={15} className="animate-spin" />
                ) : (
                  <XCircle size={15} />
                )}
                لغو ثبت‌ نام
              </button>
            )}
          </div>
        </div>

        {/* Event Information */}

        <div className="grid grid-cols-1 gap-2 text-sm text-gray-500 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="shrink-0" />
            <span>شروع: {formatDate(event.start_time)}</span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarOff size={16} className="shrink-0" />
            <span>پایان: {formatDate(event.end_time)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={16} className="shrink-0" />
            <span>
              ساعت: {formatTime(event.start_time)} تا{" "}
              {formatTime(event.end_time)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0" />
            <span>مکان: {event.location}</span>
          </div>

          {!isConfirmed && registration.queue_position !== null && (
            <div className="mt-2 flex items-center gap-2 text-sm text-amber-600">
              جایگاه شما در صف انتظار:{" "}
              <strong>
                {registration.queue_position.toLocaleString("fa-IR")}
              </strong>
            </div>
          )}

          {event.is_cancelled && (
            <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
              این رویداد توسط برگزار کننده لغو شده است.
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
