// src/pages/dashboard/student/EventsPage.tsx

import { CalendarDays, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ApiError } from "../../../api/client";
import {
  getPublicEvents,
  type EventCategory,
  type EventWithCapacity,
} from "../../../api/event";
import EventCard from "../../../components/dashboard/student/EventCard";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const categories: EventCategory[] = [
  "کارگاه",
  "سمینار",
  "مسابقه",
  "بازدید علمی",
  "سایر",
];

const PAGE_SIZE = 9;

export default function EventsPage() {
  useDocumentTitle("رویدادهای آینده");
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventWithCapacity[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<EventCategory | "">("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublicEvents({
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: category || undefined,
        event_status: "upcoming",
      });

      setEvents(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "دریافت فهرست رویدادها با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleCategoryChange = (value: EventCategory | "") => {
    setCategory(value);
    setPage(0);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">رویدادهای آینده</h1>

        <p className="text-sm text-gray-500 mt-1">
          رویدادهای دانشگاه را مشاهده کنید و در آن‌ ها ثبت‌ نام کنید.
        </p>
      </div>

      <div className="w-full flex flex-col md:flex-row md:justify-between gap-3 rounded-md border border-gray-200 bg-white p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="جست و جوی عنوان رویداد..."
              className="md:w-sm w-full pr-10 pl-4 py-2.5 rounded-md border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
            />
          </div>

          <select
            value={category}
            onChange={(e) =>
              handleCategoryChange(e.target.value as EventCategory | "")
            }
            className="px-4 py-2.5 rounded-md cursor-pointer border border-gray-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">همه دسته‌ بندی ‌ها</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void loadEvents()}
          disabled={loading}
          className="flex items-center text-sm justify-center gap-2 px-4 py-2 rounded-md cursor-pointer bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 transition"
        >
          <RefreshCw size={16} />
          بروزرسانی
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadEvents()}
            className="shrink-0 font-medium underline"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-white py-16 text-center flex flex-col items-center text-gray-500">
          در حال دریافت اطلاعات...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-white py-16 text-center flex flex-col items-center">
          <CalendarDays size={23} className="text-gray-500 mb-2" />
          <p className="text-gray-600 font-medium">رویدادی پیدا نشد</p>

          <p className="text-sm text-gray-400 mt-1">
            عبارت جست و جو یا دسته ‌بندی انتخاب‌ شده را تغییر دهید.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onViewDetails={(id) => navigate(`/dashboard/events/${id}`)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-md border border-gray-200 px-4 py-2 text-sm cursor-pointer disabled:cursor-default transition disabled:opacity-40"
              >
                قبلی
              </button>

              <span className="text-sm text-gray-600">
                صفحه {(page + 1).toLocaleString("fa-IR")} از{" "}
                {totalPages.toLocaleString("fa-IR")}
              </span>

              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-md border border-gray-200 px-4 py-2 text-sm cursor-pointer disabled:cursor-default transition disabled:opacity-40"
              >
                بعدی
              </button>
            </div>
          )}
        </>
      )}

      {!loading && total > 0 && (
        <p className="text-center text-xs text-gray-400">
          مجموع {total.toLocaleString("fa-IR")} رویداد
        </p>
      )}
    </div>
  );
}
