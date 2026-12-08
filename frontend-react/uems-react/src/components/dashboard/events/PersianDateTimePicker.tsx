// src/components/dashboard/event/PersianDateTimePicker.tsx

import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { getTehranNowLocal } from "../../../utils/dateTime";

interface PersianDateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  hasError: boolean;
  inputClass: (hasError: boolean) => string;
  placeholder?: string;
}

interface JalaliDate {
  year: number;
  month: number;
  day: number;
}

const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const PERSIAN_WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const EN_TO_FA_DIGITS: Record<string, string> = {
  "0": "۰",
  "1": "۱",
  "2": "۲",
  "3": "۳",
  "4": "۴",
  "5": "۵",
  "6": "۶",
  "7": "۷",
  "8": "۸",
  "9": "۹",
};

function toPersianDigits(input: string): string {
  return input.replace(/[0-9]/g, (digit) => EN_TO_FA_DIGITS[digit] ?? digit);
}

function parseLocalDateTime(value: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);

  if (!match) return null;

  const [, y, mo, d, h, mi] = match;

  return {
    year: Number(y),
    month: Number(mo),
    day: Number(d),
    hour: Number(h),
    minute: Number(mi),
  };
}

function getJalaliDate(value: string): JalaliDate | null {
  const parsed = parseLocalDateTime(value);

  if (!parsed) return null;

  const result = toJalaali(parsed.year, parsed.month, parsed.day);

  return {
    year: result.jy,
    month: result.jm,
    day: result.jd,
  };
}

function getGregorianDate(
  year: number,
  month: number,
  day: number,
): { year: number; month: number; day: number } {
  const result = toGregorian(year, month, day);

  return {
    year: result.gy,
    month: result.gm,
    day: result.gd,
  };
}

function getFirstWeekday(year: number, month: number): number {
  const date = getGregorianDate(year, month, 1);

  // Gregorian Sunday = 0; Persian week starts on Saturday.
  const weekday = new Date(
    Date.UTC(date.year, date.month - 1, date.day),
  ).getUTCDay();

  return (weekday + 1) % 7;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function getTodayJalali(): JalaliDate {
  const today = parseLocalDateTime(getTehranNowLocal());

  if (!today) {
    throw new Error("امکان دریافت تاریخ امروز تهران وجود ندارد.");
  }

  const result = toJalaali(today.year, today.month, today.day);

  return {
    year: result.jy,
    month: result.jm,
    day: result.jd,
  };
}

export default function PersianDateTimePicker({
  value,
  onChange,
  hasError,
  inputClass,
  placeholder = "انتخاب تاریخ و زمان",
}: PersianDateTimePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);

  const today = getTodayJalali();
  const currentDate = getJalaliDate(value);
  const parsedValue = parseLocalDateTime(value);

  const [viewYear, setViewYear] = useState(currentDate?.year ?? today.year);

  const [viewMonth, setViewMonth] = useState(currentDate?.month ?? today.month);

  const [selectedDay, setSelectedDay] = useState<number | null>(
    currentDate?.day ?? null,
  );

  const [hours, setHours] = useState(parsedValue?.hour ?? 0);

  const [minutes, setMinutes] = useState(parsedValue?.minute ?? 0);

  useEffect(() => {
    if (!value) {
      setSelectedDay(null);
      setHours(0);
      setMinutes(0);
      setViewYear(today.year);
      setViewMonth(today.month);
      return;
    }

    const parsed = parseLocalDateTime(value);
    const jalali = getJalaliDate(value);

    if (!parsed || !jalali) return;

    setViewYear(jalali.year);
    setViewMonth(jalali.month);
    setSelectedDay(jalali.day);
    setHours(parsed.hour);
    setMinutes(parsed.minute);
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;

    const handler = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [isOpen]);

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((year) => year - 1);
    } else {
      setViewMonth((month) => month - 1);
    }

    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((year) => year + 1);
    } else {
      setViewMonth((month) => month + 1);
    }

    setSelectedDay(null);
  };

  const handleDaySelect = (day: number) => {
    setSelectedDay(day);
  };

  const handleConfirm = () => {
    if (selectedDay === null) return;

    const date = getGregorianDate(viewYear, viewMonth, selectedDay);

    const result = [
      `${date.year}-${pad(date.month)}-${pad(date.day)}`,
      `${pad(hours)}:${pad(minutes)}`,
    ].join("T");

    onChange(result);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelectedDay(null);
    setHours(0);
    setMinutes(0);
    onChange("");
    setIsOpen(false);
  };

  const displayValue =
    currentDate && parsedValue
      ? `${toPersianDigits(String(currentDate.year))}/${toPersianDigits(pad(currentDate.month))}/${toPersianDigits(pad(currentDate.day))} - ${toPersianDigits(pad(parsedValue.hour))}:${toPersianDigits(pad(parsedValue.minute))}`
      : "";

  const daysInMonth = jalaaliMonthLength(viewYear, viewMonth);
  const firstWeekday = getFirstWeekday(viewYear, viewMonth);

  const days: (number | null)[] = [];

  for (let i = 0; i < firstWeekday; i++) {
    days.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="text"
        readOnly
        value={displayValue}
        placeholder={placeholder}
        onClick={() => setIsOpen((open) => !open)}
        className={`${inputClass(hasError)} pl-10 cursor-pointer`}
        aria-label={placeholder}
      />

      <CalendarDays
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />

      {isOpen && (
        <div
          className="absolute z-50 bottom-full mb-3 left-0 w-[280px] bg-white border border-gray-200 rounded-md shadow-lg p-2.5"
          dir="rtl"
        >
          <div className="flex items-center justify-between mb-2 pb-1 border-b border-gray-100">
            <button
              type="button"
              onClick={nextMonth}
              className="p-1 rounded-md hover:bg-gray-100 text-gray-500 transition cursor-pointer"
              aria-label="ماه بعد"
            >
              <ChevronRight size={16} />
            </button>

            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-700">
              <span>{PERSIAN_MONTHS[viewMonth - 1]}</span>
              <span>{toPersianDigits(String(viewYear))}</span>
            </div>

            <button
              type="button"
              onClick={prevMonth}
              className="p-1 rounded-md hover:bg-gray-100 text-gray-500 transition cursor-pointer"
              aria-label="ماه قبل"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {PERSIAN_WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[13px] font-semibold text-gray-400 py-0.5"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={index} />;
              }

              const isSelected = selectedDay === day;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDaySelect(day)}
                  className={`h-7 rounded-md text-[13px] transition cursor-pointer ${
                    isSelected
                      ? "bg-blue-700 text-white font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {toPersianDigits(String(day))}
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-1.5 justify-center" dir="ltr">
              <select
                value={hours}
                onChange={(event) => setHours(Number(event.target.value))}
                className="h-8 px-1.5 text-[13px] bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-blue-700 cursor-pointer"
                aria-label="ساعت"
              >
                {Array.from({ length: 24 }, (_, index) => (
                  <option key={index} value={index}>
                    {toPersianDigits(pad(index))}
                  </option>
                ))}
              </select>

              <span className="text-gray-400 text-[13px] font-bold">:</span>

              <select
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
                className="h-8 px-1.5 text-[13px] bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-blue-700 cursor-pointer"
                aria-label="دقیقه"
              >
                {Array.from({ length: 12 }, (_, index) => index * 5).map(
                  (minute) => (
                    <option key={minute} value={minute}>
                      {toPersianDigits(pad(minute))}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClear}
              className="flex-1 px-2 py-1.5 rounded-md border border-gray-200 bg-white text-gray-600 text-[13px] hover:bg-gray-50 transition cursor-pointer"
            >
              پاک کردن
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={selectedDay === null}
              className="flex-1 px-2 py-1.5 rounded-md bg-blue-700 text-white text-[13px] font-medium hover:bg-blue-800 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              تأیید
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
