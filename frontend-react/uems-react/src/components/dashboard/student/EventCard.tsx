// src/components/dashboard/student/EventCard.tsx

import {
  ArrowLeft,
  CalendarDays,
  CalendarOff,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import type { EventWithCapacity } from "../../../api/event";

interface EventCardProps {
  event: EventWithCapacity;
  onViewDetails: (eventId: number) => void;
}

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "long",
  day: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: "Asia/Tehran",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

function formatTime(value: string) {
  return timeFormatter.format(new Date(value));
}

export default function EventCard({ event, onViewDetails }: EventCardProps) {
  const isFull = event.remaining_capacity <= 0;

  return (
    <article className="flex flex-col rounded-md border border-gray-200 bg-white p-5 hover:scale-[102%] shadow-xs transition-all">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {event.category}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            isFull ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
          }`}
        >
          {isFull ? "ظرفیت تکمیل" : "دارای ظرفیت"}
        </span>
      </div>

      <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-800">
        {event.title}
      </h3>

      <p className="mb-5 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
        {event.description || "توضیحاتی برای این رویداد ثبت نشده است."}
      </p>

      <div className="mb-5 space-y-3 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <CalendarDays size={17} className="shrink-0 text-gray-400" />
          <span>شروع: {formatDate(event.start_time)}</span>
        </div>

        <div className="flex items-center gap-2">
          <CalendarOff size={17} className="shrink-0 text-gray-400" />
          <span>پایان: {formatDate(event.end_time)}</span>
        </div>

        <div className="flex items-center gap-2">
          <Clock size={17} className="shrink-0 text-gray-400" />
          <span>
            {formatTime(event.start_time)} تا {formatTime(event.end_time)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={17} className="shrink-0 text-gray-400" />
          <span className="line-clamp-1">{event.location}</span>
        </div>

        <div className="flex items-center gap-2">
          <Users size={17} className="shrink-0 text-gray-400" />
          <span>
            {event.confirmed_count.toLocaleString("fa-IR")} از{" "}
            {event.capacity.toLocaleString("fa-IR")} نفر ثبت ‌نام کرده‌ اند
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-xs text-gray-500">
          برگزار کننده: {event.organizer.first_name} {event.organizer.last_name}
        </span>

        <button
          type="button"
          onClick={() => onViewDetails(event.id)}
          className="flex shrink-0 items-center cursor-pointer gap-1 text-sm font-medium text-blue-700 transition hover:text-blue-800"
        >
          جزئیات
          <ArrowLeft size={16} />
        </button>
      </div>
    </article>
  );
}
