// src/pages/dashboard/student/EventDetailPage.tsx

import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Clock3,
  MapPin,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ApiError } from "../../../api/client";
import { getEvent, type EventWithCapacity } from "../../../api/event";
import {
  cancelRegistration,
  getMyRegistrations,
  registerEvent,
  type MyRegistration,
} from "../../../api/registrations";
import RegistrationCancelModal from "../../../components/dashboard/student/RegistrationCancelModal";
import { useAuthStore } from "../../../stores/authStore";

// Formatters

const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: "Asia/Tehran",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatDate(value: string) {
  const date = new Date(value);

  const parts = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    timeZone: "Asia/Tehran",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("weekday")} ${get("day")} ${get("month")} ${get("year")}`;
}

function formatTime(value: string) {
  return timeFormatter.format(new Date(value));
}

export default function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [event, setEvent] = useState<EventWithCapacity | null>(null);
  const [registration, setRegistration] = useState<MyRegistration | null>(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const id = Number(eventId);

  const loadData = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) {
      setError("شناسه رویداد معتبر نیست.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const eventData = await getEvent(id);
      setEvent(eventData);

      if (isAuthenticated) {
        const registrations = await getMyRegistrations();

        const currentRegistration =
          registrations.find((item) => item.event_id === id) ?? null;

        setRegistration(currentRegistration);
      } else {
        setRegistration(null);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "دریافت اطلاعات رویداد با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Register

  const handleRegister = async () => {
    if (!event) return;

    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          returnTo: `/events/${event.id}`,
        },
      });
      return;
    }

    try {
      setProcessing(true);
      setActionError("");
      setSuccessMessage("");

      const result = await registerEvent(event.id);

      await loadData();

      setSuccessMessage(
        result.status === "confirmed"
          ? "ثبت‌ نام شما با موفقیت انجام شد."
          : "ظرفیت رویداد تکمیل است؛ شما به صف انتظار اضافه شدید.",
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "ثبت‌ نام با خطا مواجه شد.",
      );
    } finally {
      setProcessing(false);
    }
  };

  // Cancel Registration

  const handleCancel = () => {
    setCancelError("");
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!event || !registration) return;

    try {
      setProcessing(true);
      setCancelError("");
      setSuccessMessage("");

      await cancelRegistration(event.id);
      await loadData();

      setIsCancelModalOpen(false);
      setSuccessMessage("ثبت‌ نام شما با موفقیت لغو شد.");
    } catch (err) {
      setCancelError(
        err instanceof ApiError ? err.message : "لغو ثبت‌ نام با خطا مواجه شد.",
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleCloseCancelModal = () => {
    if (processing) return;

    setIsCancelModalOpen(false);
    setCancelError("");
  };

  // Loading

  if (loading) {
    return (
      <div className="flex items-center justify-center">
        <div className="py-16 text-sm text-gray-500">
          در حال دریافت اطلاعات...
        </div>
      </div>
    );
  }

  // Event Status

  const isCancelled = event?.is_cancelled ?? false;

  const hasStarted = event
    ? new Date(event.start_time).getTime() <= Date.now()
    : false;

  const isFull = event ? event.remaining_capacity <= 0 : false;

  const canRegister =
    Boolean(event) && !registration && !isCancelled && !hasStarted;

  const canCancel =
    Boolean(event && registration) && !isCancelled && !hasStarted;

  const completionPercentage = event
    ? Math.min(100, (event.confirmed_count / Math.max(event.capacity, 1)) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Back Button */}

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-800"
      >
        <ArrowRight size={18} />
        بازگشت
      </button>

      {/* Messages */}

      <div className="space-y-2">
        {error && (
          <AlertMessage
            type="error"
            message={error}
            action={
              <button
                type="button"
                onClick={() => void loadData()}
                className="shrink-0 cursor-pointer text-sm underline underline-offset-4"
              >
                تلاش مجدد
              </button>
            }
            onClose={() => setError("")}
          />
        )}

        {actionError && (
          <AlertMessage
            type="error"
            message={actionError}
            onClose={() => setActionError("")}
          />
        )}

        {successMessage && (
          <AlertMessage
            type="success"
            message={successMessage}
            onClose={() => setSuccessMessage("")}
          />
        )}
      </div>

      {/* Event Not Found */}

      {!event && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center">
          <XCircle size={32} className="mx-auto mb-3 text-gray-400" />

          <h2 className="mb-2 font-semibold text-gray-800">
            رویداد مورد نظر پیدا نشد
          </h2>

          <p className="mb-4 text-sm text-gray-500">
            امکان دریافت اطلاعات این رویداد وجود ندارد.
          </p>

          <button
            type="button"
            onClick={() => void loadData()}
            className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-700"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Event Details */}

      {event && (
        <>
          <section className="rounded-md border border-gray-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-sm text-blue-600">{event.category}</span>

              <span className="text-gray-300">|</span>

              <EventStatus
                isCancelled={isCancelled}
                hasStarted={hasStarted}
                isFull={isFull}
              />
            </div>

            <h1 className="text-xl font-bold text-gray-800">{event.title}</h1>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              {event.description || "توضیحاتی برای این رویداد ثبت نشده است."}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
              <InfoItem
                icon={<CalendarDays size={18} />}
                label="تاریخ شروع"
                value={formatDate(event.start_time)}
              />

              <InfoItem
                icon={<CalendarDays size={18} />}
                label="تاریخ پایان"
                value={formatDate(event.end_time)}
              />

              <InfoItem
                icon={<Clock size={18} />}
                label="ساعت برگزاری"
                value={`${formatTime(event.start_time)} تا ${formatTime(event.end_time)}`}
              />

              <InfoItem
                icon={<MapPin size={18} />}
                label="محل برگزاری"
                value={event.location}
              />

              <InfoItem
                icon={<UserRound size={18} />}
                label="برگزار کننده"
                value={`${event.organizer.first_name} ${event.organizer.last_name}`}
              />
            </div>
          </section>

          {/* Capacity and Registration */}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <section className="flex flex-col justify-between rounded-md border border-gray-200 bg-white p-5 lg:col-span-2">
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800">وضعیت ظرفیت</h2>

                  <span className="text-xs text-gray-500">
                    {Math.round(completionPercentage).toLocaleString("fa-IR")}٪
                    تکمیل
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <CapacityItem title="ظرفیت کل" value={event.capacity} />

                  <CapacityItem
                    title="ثبت‌ نام قطعی"
                    value={event.confirmed_count}
                  />

                  <CapacityItem
                    title="صف انتظار"
                    value={event.waitlisted_count}
                  />

                  <CapacityItem
                    title="ظرفیت باقی‌ مانده"
                    value={event.remaining_capacity}
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                  <span>میزان تکمیل ظرفیت</span>

                  <span>
                    {event.confirmed_count.toLocaleString("fa-IR")} از{" "}
                    {event.capacity.toLocaleString("fa-IR")}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Registration Section */}

            <section className="flex flex-col justify-between rounded-md border border-gray-200 bg-white p-5">
              <div className="mb-5 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <h2 className="text-sm font-semibold text-gray-800">
                      وضعیت ثبت‌ نام
                    </h2>

                    {registration ? (
                      <div
                        className={`rounded-md border p-4 ${
                          registration.status === "confirmed"
                            ? "border-green-200 bg-green-50"
                            : "border-amber-200 bg-amber-50"
                        }`}
                      >
                        <RegistrationStatus registration={registration} />
                      </div>
                    ) : (
                      <p className="text-sm leading-7 text-gray-500">
                        هنوز در این رویداد ثبت‌ نام نکرده‌اید.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <h2 className="text-sm font-semibold text-gray-800">
                      ثبت‌ نام در رویداد
                    </h2>

                    <p className="text-sm leading-7 text-gray-500">
                      برای ثبت‌ نام در این رویداد ابتدا وارد حساب کاربری خود
                      شوید.
                    </p>
                  </>
                )}
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                {canRegister && (
                  <button
                    type="button"
                    onClick={() => void handleRegister()}
                    disabled={processing}
                    className="w-full cursor-pointer rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processing
                      ? "در حال انجام..."
                      : isFull
                        ? "عضویت در صف انتظار"
                        : "ثبت‌ نام در رویداد"}
                  </button>
                )}

                {canCancel && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={processing}
                    className="w-full cursor-pointer rounded-md border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    لغو ثبت‌ نام
                  </button>
                )}

                {!registration && (isCancelled || hasStarted) && (
                  <p className="text-xs leading-6 text-gray-500">
                    امکان ثبت‌ نام در این رویداد وجود ندارد.
                  </p>
                )}

                {registration && !canCancel && (
                  <p className="text-xs leading-6 text-gray-500">
                    در حال حاضر امکان لغو ثبت‌ نام وجود ندارد.
                  </p>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Cancel Modal */}

      {isCancelModalOpen && event && (
        <RegistrationCancelModal
          eventTitle={event.title}
          isProcessing={processing}
          error={cancelError}
          onClose={handleCloseCancelModal}
          onConfirm={() => void handleConfirmCancel()}
        />
      )}
    </div>
  );
}

// Alert Message

function AlertMessage({
  type,
  message,
  action,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  action?: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onClose();
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [message, onClose]);

  const styles = {
    error: "border-red-200 bg-red-50 text-red-700",
    success: "border-green-200 bg-green-50 text-green-700",
  };

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-md border p-3 text-sm ${styles[type]}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {type === "error" ? (
          <XCircle size={18} className="shrink-0" />
        ) : (
          <CheckCircle2 size={18} className="shrink-0" />
        )}

        <span className="break-words">{message}</span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {action}

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پیام"
          className="cursor-pointer rounded p-1 transition hover:bg-black/5"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}

// Event Status

function EventStatus({
  isCancelled,
  hasStarted,
  isFull,
}: {
  isCancelled: boolean;
  hasStarted: boolean;
  isFull: boolean;
}) {
  if (isCancelled) {
    return <span className="text-xs text-red-600">لغو شده</span>;
  }

  if (hasStarted) {
    return <span className="text-xs text-gray-500">شروع شده</span>;
  }

  if (isFull) {
    return <span className="text-xs text-amber-600">ظرفیت تکمیل شده</span>;
  }

  return <span className="text-xs text-green-600">ثبت‌ نام فعال</span>;
}

// Info Item

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-gray-400">{icon}</span>

      <div className="flex min-w-0 gap-1">
        <span className="shrink-0 text-sm font-medium">{label}:</span>
        <p className="break-words text-sm text-gray-600">{value}</p>
      </div>
    </div>
  );
}

// Capacity Item

function CapacityItem({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <p className="text-xs text-gray-500">{title}</p>

      <p className="mt-3 text-xl font-semibold text-gray-800">
        {value.toLocaleString("fa-IR")}
      </p>
    </div>
  );
}

// Registration Status

function RegistrationStatus({
  registration,
}: {
  registration: MyRegistration;
}) {
  const isConfirmed = registration.status === "confirmed";

  return (
    <div>
      <div className="flex items-center gap-2">
        {isConfirmed ? (
          <CheckCircle2 size={18} className="text-green-600" />
        ) : (
          <Clock3 size={18} className="text-amber-600" />
        )}

        <span
          className={`text-sm font-medium ${
            isConfirmed ? "text-green-700" : "text-amber-700"
          }`}
        >
          {isConfirmed ? "ثبت‌ نام قطعی" : "در صف انتظار"}
        </span>
      </div>

      {isConfirmed ? (
        <p className="mt-2 text-xs leading-6 text-gray-500">
          ثبت‌ نام شما در این رویداد با موفقیت انجام شده است.
        </p>
      ) : (
        <>
          <p className="mt-2 text-xs leading-6 text-gray-500">
            شما در صف انتظار این رویداد قرار دارید.
          </p>

          {registration.queue_position !== null && (
            <p className="mt-2 text-xs text-gray-600">
              جایگاه شما در صف:{" "}
              <span className="font-semibold text-gray-800">
                {registration.queue_position.toLocaleString("fa-IR")}
              </span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
