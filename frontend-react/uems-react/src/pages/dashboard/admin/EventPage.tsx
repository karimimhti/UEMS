// src/pages/dashboard/admin/EventPage.tsx

import { CalendarPlus, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { removeRegistration } from "../../../api/admin";
import {
  cancelEvent,
  createEvent,
  getEventParticipants,
  getManageEvents,
  updateEvent,
} from "../../../api/event";

import type {
  EventCategory,
  EventParticipantsResponse,
  EventPayload,
  EventStatus,
  EventWithCapacity,
} from "../../../api/event";

import type { EventStatsData } from "../../../components/dashboard/events/EventStats";
import EventStats from "../../../components/dashboard/events/EventStats";

import { ApiError } from "../../../api/client";
import { AlertMessage1 } from "../../../components/AlertMessage";
import EventCancelModal from "../../../components/dashboard/events/EventCancelModal";
import EventFilters from "../../../components/dashboard/events/EventFilters";
import EventFormModal from "../../../components/dashboard/events/EventFormModal";
import EventParticipantsModal from "../../../components/dashboard/events/EventParticipantsModal";
import EventsTable from "../../../components/dashboard/events/EventTable";
import RegistrationRemoveModal from "../../../components/dashboard/events/RegistrationRemoveModal";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const PAGE_SIZE = 4;

type ModalMode = "create" | "edit";

export default function EventsPage() {
  useDocumentTitle("مدیریت رویدادها");
  const [events, setEvents] = useState<EventWithCapacity[]>([]);
  const [total, setTotal] = useState(0);

  const [stats, setStats] = useState<EventStatsData>({
    total: 0,
    upcoming: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  });
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
  } | null>(null);
  const [mineOnly, setMineOnly] = useState(false);
  const [cancelModalEvent, setCancelModalEvent] =
    useState<EventWithCapacity | null>(null);

  const [cancelError, setCancelError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | "">("");
  const [statusFilter, setStatusFilter] = useState<EventStatus | "">("");
  const [processingRegistrationId, setProcessingRegistrationId] = useState<
    number | null
  >(null);

  const [page, setPage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [formModal, setFormModal] = useState<{
    mode: ModalMode;
    event: EventWithCapacity | null;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [processingEventId, setProcessingEventId] = useState<number | null>(
    null,
  );

  const [participantsEvent, setParticipantsEvent] =
    useState<EventWithCapacity | null>(null);

  const [participantsData, setParticipantsData] =
    useState<EventParticipantsResponse | null>(null);

  const [isParticipantsLoading, setIsParticipantsLoading] = useState(false);

  const [registrationToRemove, setRegistrationToRemove] = useState<
    number | null
  >(null);

  const [removeRegistrationError, setRemoveRegistrationError] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      setError("");

      const response = await getManageEvents({
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        event_status: statusFilter || undefined,
        mine_only: mineOnly || undefined,
      });

      setEvents(response.items);
      setTotal(response.total);
    } catch (err) {
      console.error(err);

      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("خطای غیرمنتظره‌ای هنگام دریافت فهرست رویدادها رخ داد.");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, search, categoryFilter, statusFilter, mineOnly]);

  const loadStats = useCallback(async () => {
    try {
      const [upcoming, ongoing, completed, cancelled] = await Promise.all([
        getManageEvents({
          skip: 0,
          limit: 1,
          event_status: "upcoming",
        }),
        getManageEvents({
          skip: 0,
          limit: 1,
          event_status: "ongoing",
        }),
        getManageEvents({
          skip: 0,
          limit: 1,
          event_status: "completed",
        }),
        getManageEvents({
          skip: 0,
          limit: 1,
          event_status: "cancelled",
        }),
      ]);

      setStats({
        total:
          upcoming.total + ongoing.total + completed.total + cancelled.total,
        upcoming: upcoming.total,
        ongoing: ongoing.total,
        completed: completed.total,
        cancelled: cancelled.total,
      });
    } catch (err) {
      console.error("Loading event statistics failed:", err);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);

    await Promise.all([loadEvents(), loadStats()]);
  };

  const handleFormSubmit = async (payload: EventPayload) => {
    try {
      setIsSubmitting(true);
      setActionError("");
      setNotification(null);

      if (formModal?.mode === "create") {
        await createEvent(payload);

        setNotification({
          type: "success",
          title: "عملیات موفق",
          message: "رویداد جدید با موفقیت ایجاد شد.",
        });
      } else if (formModal?.mode === "edit" && formModal.event) {
        await updateEvent(formModal.event.id, payload);

        setNotification({
          type: "success",
          title: "عملیات موفق",
          message: "اطلاعات رویداد با موفقیت ویرایش شد.",
        });
      }

      setFormModal(null);
      await Promise.all([loadEvents(), loadStats()]);
    } catch (err) {
      console.error("Event form submission error:", err);

      setNotification({
        type: "error",
        title: "عملیات ناموفق",
        message:
          err instanceof ApiError
            ? err.message
            : "ذخیره اطلاعات رویداد با خطا مواجه شد.",
      });

      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = (event: EventWithCapacity) => {
    setCancelError("");
    setCancelModalEvent(event);
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalEvent) return;

    const event = cancelModalEvent;

    try {
      setProcessingEventId(event.id);
      setCancelError("");
      setNotification(null);

      await cancelEvent(event.id);

      setCancelModalEvent(null);

      setNotification({
        type: "success",
        title: "عملیات موفق",
        message: `رویداد «${event.title}» با موفقیت لغو شد.`,
      });

      await Promise.all([loadEvents(), loadStats()]);
    } catch (err) {
      console.error("Event cancellation failed:", err);

      setCancelModalEvent(null);

      setNotification({
        type: "error",
        title: "عملیات ناموفق",
        message:
          err instanceof ApiError
            ? err.message
            : "خطای غیر منتظره‌ای هنگام لغو رویداد رخ داد.",
      });
    } finally {
      setProcessingEventId(null);
    }
  };

  const handleShowParticipants = async (event: EventWithCapacity) => {
    setParticipantsEvent(event);
    setParticipantsData(null);
    setIsParticipantsLoading(true);
    setActionError("");

    try {
      const response = await getEventParticipants(event.id);
      setParticipantsData(response);
    } catch (err) {
      console.error(err);

      if (err instanceof ApiError) {
        setActionError(err.message);
      } else {
        setActionError(
          "خطای غیرمنتظره‌ای هنگام دریافت فهرست شرکت‌ کنندگان رخ داد.",
        );
      }

      setParticipantsEvent(null);
    } finally {
      setIsParticipantsLoading(false);
    }
  };

  const handleRemoveRegistration = (registrationId: number) => {
    setRemoveRegistrationError("");
    setRegistrationToRemove(registrationId);
  };

  const handleConfirmRemoveRegistration = async () => {
    if (!participantsEvent || registrationToRemove === null) return;

    try {
      setProcessingRegistrationId(registrationToRemove);
      setRemoveRegistrationError("");
      setNotification(null);

      await removeRegistration(registrationToRemove);

      const response = await getEventParticipants(participantsEvent.id);
      setParticipantsData(response);

      await loadEvents();

      setRegistrationToRemove(null);

      setNotification({
        type: "success",
        title: "عملیات موفق",
        message: "ثبت ‌نام شرکت ‌کننده با موفقیت حذف شد.",
      });
    } catch (err) {
      console.error("Removing registration failed:", err);

      setRegistrationToRemove(null);

      setNotification({
        type: "error",
        title: "عملیات ناموفق",
        message:
          err instanceof ApiError
            ? err.message
            : "خطای غیر منتظره‌ای هنگام حذف ثبت‌نام رخ داد.",
      });
    } finally {
      setProcessingRegistrationId(null);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-gray-800">مدیریت رویدادها</h1>

          <p className="text-sm text-gray-500 mt-1">
            ایجاد، مشاهده و مدیریت رویدادهای سامانه
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center text-sm justify-center gap-2 px-4 py-2 rounded-md cursor-pointer border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            تازه سازی
          </button>

          <button
            type="button"
            onClick={() => {
              setActionError("");
              setFormModal({
                mode: "create",
                event: null,
              });
            }}
            className="inline-flex items-center text-sm justify-center gap-2 px-4 py-2 rounded-md cursor-pointer bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <CalendarPlus size={18} />
            ایجاد رویداد
          </button>
        </div>
      </div>

      {/* Statistics */}
      <EventStats stats={stats} />

      {/* Filters */}
      <EventFilters
        search={search}
        mineOnly={mineOnly}
        onMineOnlyChange={(value) => {
          setMineOnly(value);
          setPage(0);
        }}
        categoryFilter={categoryFilter}
        statusFilter={statusFilter}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(0);
        }}
        onCategoryChange={(value) => {
          setCategoryFilter(value);
          setPage(0);
        }}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setPage(0);
        }}
      />

      {/* Notifications */}
      {notification && (
        <AlertMessage1
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Action Error */}
      {actionError && (
        <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 text-sm">
          <span>{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            className="text-red-500 hover:text-red-700 cursor-pointer transition"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Load Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 text-sm">
          {error}
        </div>
      )}

      {/* Events Table */}
      <EventsTable
        events={events}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        isLoading={isLoading}
        processingEventId={processingEventId}
        onPageChange={setPage}
        onShowParticipants={handleShowParticipants}
        onEdit={(event) => {
          setActionError("");
          setFormModal({
            mode: "edit",
            event,
          });
        }}
        onCancel={handleCancel}
      />

      {/* Create / Edit Modal */}
      {formModal && (
        <EventFormModal
          mode={formModal.mode}
          event={formModal.event}
          isSubmitting={isSubmitting}
          onClose={() => {
            if (!isSubmitting) setFormModal(null);
          }}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Participants Modal */}
      {participantsEvent && (
        <EventParticipantsModal
          event={participantsEvent}
          data={participantsData}
          isLoading={isParticipantsLoading}
          processingRegistrationId={processingRegistrationId}
          onRemove={handleRemoveRegistration}
          onClose={() => {
            if (processingRegistrationId !== null) return;

            setParticipantsEvent(null);
            setParticipantsData(null);
            setActionError("");
          }}
        />
      )}

      {cancelModalEvent && (
        <EventCancelModal
          event={cancelModalEvent}
          isProcessing={processingEventId === cancelModalEvent.id}
          error={cancelError}
          onClose={() => {
            if (processingEventId !== null) return;

            setCancelModalEvent(null);
            setCancelError("");
          }}
          onConfirm={handleConfirmCancel}
        />
      )}

      {registrationToRemove !== null && (
        <RegistrationRemoveModal
          isProcessing={processingRegistrationId !== null}
          error={removeRegistrationError}
          onClose={() => {
            if (processingRegistrationId !== null) return;

            setRegistrationToRemove(null);
            setRemoveRegistrationError("");
          }}
          onConfirm={handleConfirmRemoveRegistration}
        />
      )}
    </div>
  );
}
