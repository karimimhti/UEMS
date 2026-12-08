// src/components/dashboard/event/EventFormModal.tsx

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, X } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { utcToTehran } from "../../../utils/dateTime";

import PersianDateTimePicker from "./PersianDateTimePicker";

import type {
  EventCategory,
  EventPayload,
  EventWithCapacity,
} from "../../../api/event";

// Timezone

const TIME_ZONE = "Asia/Tehran";

const tehranFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function getTehranParts(date: Date) {
  const parts = tehranFormatter.formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

function tehranToUtc(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);

  if (!match) {
    throw new Error("فرمت تاریخ و ساعت معتبر نیست.");
  }

  const [, y, mo, d, h, mi] = match;

  const year = Number(y);
  const month = Number(mo);
  const day = Number(d);
  const hour = Number(h);
  const minute = Number(mi);

  const target = Date.UTC(year, month - 1, day, hour, minute);

  const check = new Date(target);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59
  ) {
    throw new Error("تاریخ یا ساعت واردشده معتبر نیست.");
  }

  let timestamp = target;

  for (let i = 0; i < 4; i++) {
    const parts = getTehranParts(new Date(timestamp));

    const representedAsUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );

    const difference = target - representedAsUtc;

    if (difference === 0) break;

    timestamp += difference;
  }

  const finalParts = getTehranParts(new Date(timestamp));

  if (
    finalParts.year !== year ||
    finalParts.month !== month ||
    finalParts.day !== day ||
    finalParts.hour !== hour ||
    finalParts.minute !== minute
  ) {
    throw new Error("تبدیل تاریخ به منطقه زمانی تهران امکان‌پذیر نیست.");
  }

  return new Date(timestamp).toISOString();
}

// Date Validation

function isValidTehranDateTime(value: string): boolean {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);

  if (!match) return false;

  const [, y, mo, d, h, mi] = match;

  const year = Number(y);
  const month = Number(mo);
  const day = Number(d);
  const hour = Number(h);
  const minute = Number(mi);

  const date = new Date(Date.UTC(year, month - 1, day, hour, minute));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day &&
    hour >= 0 &&
    hour <= 23 &&
    minute >= 0 &&
    minute <= 59
  );
}

function getCurrentTehranDateTime(): string {
  const parts = getTehranParts(new Date());

  const pad = (value: number) => String(value).padStart(2, "0");

  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(
    parts.hour,
  )}:${pad(parts.minute)}`;
}

// Validation Schema

const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "عنوان رویداد را وارد کنید")
      .max(200, "عنوان رویداد نباید بیشتر از ۲۰۰ کاراکتر باشد"),

    description: z
      .string()
      .max(2000, "توضیحات نباید بیشتر از ۲۰۰۰ کاراکتر باشد"),

    category: z.enum(["کارگاه", "سمینار", "مسابقه", "بازدید علمی", "سایر"], {
      error: "لطفاً دسته‌بندی رویداد را انتخاب کنید",
    }),

    start_time: z
      .string()
      .min(1, "زمان شروع را مشخص کنید")
      .refine(isValidTehranDateTime, "زمان شروع معتبر نیست"),

    end_time: z
      .string()
      .min(1, "زمان پایان را مشخص کنید")
      .refine(isValidTehranDateTime, "زمان پایان معتبر نیست"),

    location: z
      .string()
      .trim()
      .min(1, "محل برگزاری را وارد کنید")
      .max(200, "محل برگزاری نباید بیشتر از ۲۰۰ کاراکتر باشد"),

    capacity: z
      .string()
      .regex(/^[1-9]\d*$/, "ظرفیت باید عدد صحیح بزرگ‌تر از صفر باشد")
      .refine(
        (value) => Number.isSafeInteger(Number(value)),
        "ظرفیت واردشده معتبر نیست",
      ),
  })
  .superRefine((data, ctx) => {
    const startValid = isValidTehranDateTime(data.start_time);
    const endValid = isValidTehranDateTime(data.end_time);

    if (!startValid || !endValid) return;

    if (data.end_time <= data.start_time) {
      ctx.addIssue({
        code: "custom",
        message: "زمان پایان باید بعد از زمان شروع باشد",
        path: ["end_time"],
      });
    }

    const now = getCurrentTehranDateTime();

    if (data.start_time <= now) {
      ctx.addIssue({
        code: "custom",
        message: "زمان شروع باید در آینده باشد",
        path: ["start_time"],
      });
    }

    if (data.end_time <= now) {
      ctx.addIssue({
        code: "custom",
        message: "زمان پایان باید در آینده باشد",
        path: ["end_time"],
      });
    }
  });

type EventFormData = z.infer<typeof eventSchema>;

// Types

interface EventFormModalProps {
  mode: "create" | "edit";
  event: EventWithCapacity | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: EventPayload) => Promise<void>;
}

// Constants

const CATEGORIES: EventCategory[] = [
  "کارگاه",
  "سمینار",
  "مسابقه",
  "بازدید علمی",
  "سایر",
];

// Date Helpers

function toTehranDateTime(value?: string): string {
  if (!value) return "";

  try {
    return utcToTehran(value);
  } catch {
    return "";
  }
}

function getInitialValues(event: EventWithCapacity | null): EventFormData {
  return {
    title: event?.title ?? "",
    description: event?.description ?? "",
    category: event?.category ?? "کارگاه",
    start_time: toTehranDateTime(event?.start_time),
    end_time: toTehranDateTime(event?.end_time),
    location: event?.location ?? "",
    capacity: event ? String(event.capacity) : "",
  };
}

// Event Form Modal

export default function EventFormModal({
  mode,
  event,
  isSubmitting,
  onClose,
  onSubmit,
}: EventFormModalProps) {
  const isEdit = mode === "edit";

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: getInitialValues(event),
  });

  // Reset form when event changes

  useEffect(() => {
    reset(getInitialValues(event));
  }, [event, reset]);

  // Submit

  const handleFormSubmit = async (data: EventFormData) => {
    clearErrors("root.server");

    try {
      const payload: EventPayload = {
        title: data.title.trim(),

        description: data.description.trim() || null,

        category: data.category,

        // ساعت فرم، ساعت تهران است.
        // قبل از ارسال به API به UTC تبدیل می‌شود.
        start_time: tehranToUtc(data.start_time),

        end_time: tehranToUtc(data.end_time),

        location: data.location.trim(),

        capacity: Number(data.capacity),
      };

      await onSubmit(payload);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "خطای غیرمنتظره‌ای هنگام ثبت اطلاعات رخ داد.",
      });
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full h-12 px-3 text-sm bg-gray-50 border rounded-md outline-none transition-all duration-200 placeholder:text-gray-400 ${
      hasError
        ? "border-red-500 focus:ring-3 focus:ring-red-100 bg-red-50/30"
        : "border-gray-200 hover:border-gray-300 focus:bg-white focus:border-blue-700 focus:ring-3 focus:ring-blue-700/10"
    }`;

  const labelClass = "block text-sm font-semibold text-gray-700 mb-2";

  const errorClass = "text-xs text-red-600 mt-2";

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-modal-title"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-md shadow-xl overflow-hidden"
      >
        {/* Header */}

        <div className="flex items-center justify-between p-5 border-b border-gray-100 shrink-0">
          <h3
            id="event-form-modal-title"
            className="font-semibold text-gray-800"
          >
            {isEdit ? "ویرایش رویداد" : "ایجاد رویداد جدید"}
          </h3>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="بستن"
            className="p-1.5 rounded-md cursor-pointer text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}

        <form
          id="event-form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="flex-1 overflow-y-auto p-5 space-y-5"
        >
          {/* Title */}

          {errors.root?.server && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 leading-6">
              {errors.root.server.message}
            </div>
          )}

          <div>
            <label htmlFor="title" className={labelClass}>
              عنوان رویداد
            </label>

            <input
              id="title"
              {...register("title")}
              placeholder="عنوان رویداد را وارد کنید"
              maxLength={200}
              className={inputClass(!!errors.title)}
            />

            {errors.title && (
              <p className={errorClass}>{errors.title.message}</p>
            )}
          </div>

          {/* Description */}

          <div>
            <label htmlFor="description" className={labelClass}>
              توضیحات
            </label>

            <textarea
              id="description"
              {...register("description")}
              placeholder="توضیحات رویداد را وارد کنید..."
              maxLength={2000}
              rows={4}
              className={`${inputClass(
                !!errors.description,
              )} h-auto py-3 resize-y`}
            />

            {errors.description && (
              <p className={errorClass}>{errors.description.message}</p>
            )}
          </div>

          {/* Category and Capacity */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="category" className={labelClass}>
                دسته‌بندی
              </label>

              <select
                id="category"
                {...register("category")}
                className={`${inputClass(!!errors.category)} cursor-pointer`}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {errors.category && (
                <p className={errorClass}>{errors.category.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="capacity" className={labelClass}>
                ظرفیت
              </label>

              <input
                id="capacity"
                type="text"
                inputMode="numeric"
                dir="ltr"
                placeholder="مثلاً 50"
                {...register("capacity", {
                  setValueAs: (value: string) =>
                    value.replace(/[^0-9]/g, "").slice(0, 9),
                })}
                className={inputClass(!!errors.capacity)}
              />

              {errors.capacity && (
                <p className={errorClass}>{errors.capacity.message}</p>
              )}
            </div>
          </div>

          {/* Start and End Time */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Time */}

            <div>
              <label htmlFor="start_time" className={labelClass}>
                زمان شروع
              </label>

              <Controller
                name="start_time"
                control={control}
                render={({ field }) => (
                  <PersianDateTimePicker
                    value={field.value}
                    onChange={field.onChange}
                    hasError={!!errors.start_time}
                    inputClass={inputClass}
                    placeholder="انتخاب تاریخ و زمان شروع"
                  />
                )}
              />

              {errors.start_time && (
                <p className={errorClass}>{errors.start_time.message}</p>
              )}
            </div>

            {/* End Time */}

            <div>
              <label htmlFor="end_time" className={labelClass}>
                زمان پایان
              </label>

              <Controller
                name="end_time"
                control={control}
                render={({ field }) => (
                  <PersianDateTimePicker
                    value={field.value}
                    onChange={field.onChange}
                    hasError={!!errors.end_time}
                    inputClass={inputClass}
                    placeholder="انتخاب تاریخ و زمان پایان"
                  />
                )}
              />

              {errors.end_time && (
                <p className={errorClass}>{errors.end_time.message}</p>
              )}
            </div>
          </div>

          {/* Timezone Information */}

          <p className="text-xs text-gray-400">
            تمام تاریخ‌ها و ساعت‌ها بر اساس منطقه زمانی تهران (Asia/Tehran)
            محاسبه می‌شوند.
          </p>

          {/* Location */}

          <div>
            <label htmlFor="location" className={labelClass}>
              محل برگزاری
            </label>

            <input
              id="location"
              {...register("location")}
              placeholder="مثلاً سالن اجتماعات دانشکده"
              maxLength={200}
              className={inputClass(!!errors.location)}
            />

            {errors.location && (
              <p className={errorClass}>{errors.location.message}</p>
            )}
          </div>

          {/* Server Error */}
        </form>

        {/* Footer */}

        <div className="flex items-center gap-3 p-5 bg-gray-50 border-t border-gray-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2.5 rounded-md border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-100 transition disabled:opacity-50 cursor-pointer"
          >
            انصراف
          </button>

          <button
            type="submit"
            form="event-form"
            disabled={isSubmitting}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                در حال ثبت...
              </>
            ) : isEdit ? (
              "ذخیره تغییرات"
            ) : (
              "ایجاد رویداد"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
