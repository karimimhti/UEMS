// src/pages/dashboard/student/MyEventsPage.tsx

import { CalendarDays } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  cancelRegistration,
  getMyRegistrations,
  type MyRegistration,
} from "../../../api/registrations";

import { ApiError } from "../../../api/client";

import RegistrationCancelModal from "../../../components/dashboard/student/RegistrationCancelModal";

import MyEventsFilters, {
  type FilterType,
} from "../../../components/dashboard/student/MyEventsFilters";
import MyEventsSummary from "../../../components/dashboard/student/MyEventsSummary";
import RegistrationCard from "../../../components/dashboard/student/RegistrationCard";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

export default function MyEventsPage() {
  useDocumentTitle("ثبت نام های من");
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState<MyRegistration[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedRegistration, setSelectedRegistration] =
    useState<MyRegistration | null>(null);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyRegistrations();

      setRegistrations(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "دریافت ثبت‌ نام‌های شما با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRegistrations();
  }, [loadRegistrations]);

  const handleCancel = (registration: MyRegistration) => {
    setCancelError("");
    setSuccessMessage("");
    setSelectedRegistration(registration);
  };

  const handleConfirmCancel = async () => {
    if (!selectedRegistration || processingId !== null) return;

    try {
      setProcessingId(selectedRegistration.id);
      setCancelError("");
      setSuccessMessage("");

      await cancelRegistration(selectedRegistration.event_id);

      await loadRegistrations();

      setSelectedRegistration(null);
      setSuccessMessage("ثبت‌ نام شما با موفقیت لغو شد.");
    } catch (err) {
      setCancelError(
        err instanceof ApiError ? err.message : "لغو ثبت‌ نام با خطا مواجه شد.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleCloseCancelModal = () => {
    if (processingId !== null) return;

    setSelectedRegistration(null);
    setCancelError("");
  };

  const filteredRegistrations = registrations
    .filter((item) => {
      if (filter === "confirmed") {
        return item.status === "confirmed";
      }

      if (filter === "waitlisted") {
        return item.status === "waitlisted";
      }

      return true;
    })
    .sort(
      (a, b) =>
        new Date(a.event.start_time).getTime() -
        new Date(b.event.start_time).getTime(),
    );

  const confirmedCount = registrations.filter(
    (item) => item.status === "confirmed",
  ).length;

  const waitlistedCount = registrations.filter(
    (item) => item.status === "waitlisted",
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">ثبت نام های من</h1>

        <p className="text-sm text-gray-500 mt-1">
          وضعیت ثبت‌ نام خود در رویدادهای دانشگاه را مشاهده کنید.
        </p>
      </div>

      <MyEventsSummary
        total={registrations.length}
        confirmed={confirmedCount}
        waitlisted={waitlistedCount}
      />

      <MyEventsFilters
        filter={filter}
        onFilterChange={setFilter}
        total={registrations.length}
        confirmed={confirmedCount}
        waitlisted={waitlistedCount}
        loading={loading}
        onRefresh={() => void loadRegistrations()}
      />

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => void loadRegistrations()}
            className="shrink-0 font-medium underline"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {successMessage && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {loading ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-white py-16 text-center flex flex-col items-center text-gray-500">
          در حال دریافت اطلاعات...
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-white py-16 text-center flex flex-col items-center">
          <CalendarDays size={23} className="text-gray-500 mb-2" />

          <p className="text-gray-400 text-sm">
            {registrations.length === 0
              ? "هنوز در هیچ رویدادی ثبت‌ نام نکرده‌اید."
              : "موردی در این دسته‌ بندی وجود ندارد."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRegistrations.map((registration) => (
            <RegistrationCard
              key={registration.id}
              registration={registration}
              processing={processingId === registration.id}
              onCancel={() => handleCancel(registration)}
              onView={() =>
                navigate(`/dashboard/events/${registration.event_id}`)
              }
            />
          ))}
        </div>
      )}

      {selectedRegistration && (
        <RegistrationCancelModal
          eventTitle={selectedRegistration.event.title}
          isProcessing={processingId === selectedRegistration.id}
          error={cancelError}
          onClose={handleCloseCancelModal}
          onConfirm={handleConfirmCancel}
        />
      )}
    </div>
  );
}
