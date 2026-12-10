// src/pages/dashboard/admin/UserPage.tsx

import { useCallback, useEffect, useState } from "react";

import {
  GraduationCap,
  RefreshCw,
  UsersCollaboration,
  UserShield,
  UsersRound,
} from "lucide-react";
import {
  // deleteUser,
  getUsers,
  updateUserActive,
  updateUserRole,
} from "../../../api/admin";

import type { AdminUser, UserRole } from "../../../api/admin";

import UserTable from "../../../components/dashboard/admin/UsersTable";

import type { UserActionType } from "../../../components/dashboard/admin/UserActionModal";
import UserActionModal from "../../../components/dashboard/admin/UserActionModal";

import { AlertMessage1 } from "../../../components/AlertMessage";
import UserFilters from "../../../components/dashboard/admin/UserFilters";
import UserStats from "../../../components/dashboard/admin/UserStats";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { useAuthStore } from "../../../stores/authStore";

const PAGE_SIZE = 4;

interface Stats {
  total: number;
  admins: number;
  organizers: number;
  students: number;
}

type ActionModal = {
  type: UserActionType;
  user: AdminUser;
} | null;

export default function UsersPage() {
  useDocumentTitle("مدیریت کاربران");
  const currentUser = useAuthStore((state) => state.user);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);

  const [stats, setStats] = useState<Stats>({
    total: 0,
    admins: 0,
    organizers: 0,
    students: 0,
  });
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    title: string;
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [page, setPage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [processingUserId, setProcessingUserId] = useState<number | null>(null);

  const [actionModal, setActionModal] = useState<ActionModal>(null);
  const [modalError, setModalError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setError("");

      const response = await getUsers({
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
      });

      setUsers(response.items);
      setTotal(response.total);
    } catch (err) {
      console.error(err);
      setError("دریافت فهرست کاربران با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, search, roleFilter]);

  const loadStats = useCallback(async () => {
    try {
      const [all, admins, organizers, students] = await Promise.all([
        getUsers({ skip: 0, limit: 1 }),
        getUsers({ skip: 0, limit: 1, role: "admin" }),
        getUsers({ skip: 0, limit: 1, role: "organizer" }),
        getUsers({ skip: 0, limit: 1, role: "student" }),
      ]);

      setStats({
        total: all.total,
        admins: admins.total,
        organizers: organizers.total,
        students: students.total,
      });
    } catch (err) {
      console.error("Loading stats failed:", err);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadUsers(), loadStats()]);
  };

  const openActionModal = (type: UserActionType, user: AdminUser) => {
    if (user.role === "admin" || user.id === currentUser?.id) {
      return;
    }

    setModalError("");
    setActionModal({ type, user });
  };

  const closeActionModal = () => {
    if (actionModal && processingUserId === actionModal.user.id) {
      return;
    }

    setActionModal(null);
    setModalError("");
  };

  const handleConfirmAction = async () => {
    if (!actionModal) return;

    const { type, user } = actionModal;

    if (user.role === "admin" || user.id === currentUser?.id) {
      setModalError("امکان انجام این عملیات روی این حساب وجود ندارد.");
      return;
    }

    try {
      setProcessingUserId(user.id);
      setModalError("");
      setNotification(null);

      let successMessage = "";

      switch (type) {
        case "role": {
          const newRole: "student" | "organizer" =
            user.role === "student" ? "organizer" : "student";

          const updatedUser = await updateUserRole(user.id, {
            role: newRole,
          });

          setUsers((prev) =>
            prev.map((item) => (item.id === user.id ? updatedUser : item)),
          );

          await loadStats();

          successMessage = `نقش ${user.first_name} ${user.last_name} با موفقیت به ${
            newRole === "organizer" ? "برگزار کننده" : "دانشجو"
          } تغییر کرد.`;

          break;
        }

        case "active": {
          const newActiveStatus = !user.is_active;

          const updatedUser = await updateUserActive(user.id, {
            is_active: newActiveStatus,
          });

          setUsers((prev) =>
            prev.map((item) => (item.id === user.id ? updatedUser : item)),
          );

          successMessage = newActiveStatus
            ? `حساب کاربری ${user.first_name} ${user.last_name} با موفقیت فعال شد.`
            : `حساب کاربری ${user.first_name} ${user.last_name} با موفقیت غیرفعال شد.`;

          break;
        }
      }

      setActionModal(null);
      setModalError("");

      setNotification({
        type: "success",
        title: "عملیات موفق",
        message: successMessage,
      });
    } catch (err) {
      console.error(err);

      setActionModal(null);
      setModalError("");

      setNotification({
        type: "error",
        title: "عملیات ناموفق",
        message: "انجام عملیات با خطا مواجه شد. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setProcessingUserId(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const statCards = [
    {
      title: "کل کاربران",
      value: stats.total,
      icon: UsersRound,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "مدیران",
      value: stats.admins,
      icon: UserShield,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "برگزار کنندگان",
      value: stats.organizers,
      icon: UsersCollaboration,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "دانشجویان",
      value: stats.students,
      icon: GraduationCap,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">مدیریت کاربران</h1>

          <p className="text-sm text-gray-500 mt-1">
            مشاهده و مدیریت حساب‌ های کاربری سامانه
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
        </div>
      </div>

      {/* Statistics */}
      <UserStats statCards={statCards} />

      {/* Filters */}
      <UserFilters
        search={search}
        roleFilter={roleFilter}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(0);
        }}
        onRoleChange={(value) => {
          setRoleFilter(value);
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

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 text-sm">
          {error}
        </div>
      )}

      {/* Users Table */}
      <UserTable
        users={users}
        currentUserId={currentUser?.id}
        processingUserId={processingUserId}
        isLoading={isLoading}
        total={total}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onAction={openActionModal}
      />

      {/* Action Modal */}
      {actionModal && (
        <UserActionModal
          user={actionModal.user}
          type={actionModal.type}
          isProcessing={processingUserId === actionModal.user.id}
          error={modalError}
          onClose={closeActionModal}
          onConfirm={handleConfirmAction}
        />
      )}
    </div>
  );
}
