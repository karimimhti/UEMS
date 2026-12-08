// src/utils/dateTime.ts

const TIME_ZONE = "Asia/Tehran";

type DateTimeParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function getZonedParts(date: Date): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: string) =>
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

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Converts Tehran wall-clock time (YYYY-MM-DDTHH:mm)
 * to a UTC ISO datetime.
 */
export function tehranToUTC(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);

  if (!match) {
    throw new Error("فرمت تاریخ و ساعت معتبر نیست.");
  }

  const [, y, mo, d, h, mi] = match;
  const [year, month, day, hour, minute] = [y, mo, d, h, mi].map(Number);

  const validationDate = new Date(Date.UTC(year, month - 1, day, hour, minute));

  if (
    validationDate.getUTCFullYear() !== year ||
    validationDate.getUTCMonth() + 1 !== month ||
    validationDate.getUTCDate() !== day ||
    validationDate.getUTCHours() !== hour ||
    validationDate.getUTCMinutes() !== minute
  ) {
    throw new Error("تاریخ یا ساعت انتخاب‌شده معتبر نیست.");
  }

  const target = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = target;

  // Resolve the UTC instant corresponding to Tehran wall time.
  for (let i = 0; i < 5; i++) {
    const actual = getZonedParts(new Date(timestamp));

    const represented = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
    );

    const difference = target - represented;

    if (difference === 0) break;

    timestamp += difference;
  }

  const result = new Date(timestamp);
  const check = getZonedParts(result);

  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hour ||
    check.minute !== minute
  ) {
    throw new Error("تبدیل زمان تهران به UTC با موفقیت انجام نشد.");
  }

  return result.toISOString();
}

/**
 * Converts a UTC ISO datetime to Tehran wall-clock time.
 * Result: YYYY-MM-DDTHH:mm
 */
export function utcToTehran(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("زمان دریافتی از سرور معتبر نیست.");
  }

  const parts = getZonedParts(date);

  return [
    `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`,
    `${pad(parts.hour)}:${pad(parts.minute)}`,
  ].join("T");
}

/**
 * Returns the current Tehran wall-clock datetime.
 */
export function getTehranNowLocal(): string {
  return utcToTehran(new Date().toISOString());
}

/**
 * Formats a UTC datetime as a Persian calendar date in Tehran.
 */
export function formatTehranDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: TIME_ZONE,
    calendar: "persian",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Formats a UTC datetime as a 24-hour time in Tehran.
 */
export function formatTehranTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}
