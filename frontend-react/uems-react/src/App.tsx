// src/App.tsx

import { Navigate, Route, Routes } from "react-router-dom";

import "vazirmatn/Vazirmatn-font-face.css";
import "./index.css";

import { ProtectedRoute } from "./components/ProtectedRoute";

import { LoginPage } from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import DashboardLayout from "./layouts/DashboardLayout";
import DashboardPage from "./pages/dashboard/DashboardPage";

import EventsPage from "./pages/dashboard/admin/EventPage";
import UsersPage from "./pages/dashboard/admin/UsersPage";

import StudentEventDetailPage from "./pages/dashboard/student/EventDetailPage";
import StudentEventsPage from "./pages/dashboard/student/EventsPage";
import MyEventsPage from "./pages/dashboard/student/MyEventsPage";

import { useEffect } from "react";
import ProfilePage from "./pages/dashboard/ProfilePage";
import { useAuthStore } from "./stores/authStore";

export default function App() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const defaultRoute = "/dashboard";

  useEffect(() => {
    if (!document.title) {
      document.title = "سامانه مدیریت رویدادهای دانشگاه";
    }
  }, []);

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            {user ? (
              <DashboardLayout
                role={user.role}
                userName={`${user.first_name} ${user.last_name}`}
                phone_number={user.phone_number}
                onLogout={logout}
              />
            ) : (
              <Navigate to="/login" replace />
            )}
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRoles={["admin", "student", "organizer"]}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        {/* Events list: student / organizer / admin */}
        <Route
          path="events"
          element={
            <ProtectedRoute allowedRoles={["student", "organizer", "admin"]}>
              {user?.role === "student" ? (
                <StudentEventsPage />
              ) : (
                <EventsPage />
              )}
            </ProtectedRoute>
          }
        />

        {/* Student event details */}
        <Route
          path="events/:eventId"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentEventDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Student registrations */}
        <Route
          path="my-events"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <MyEventsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to={defaultRoute} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
