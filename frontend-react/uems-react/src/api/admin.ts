// src/api/admin.ts

import { apiRequest } from "./client";

export type UserRole = "student" | "organizer" | "admin";

export interface AdminUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  student_number: string | null;
  national_code: string | null;
  faculty: string | null;
  field_of_study: string | null;
  role: UserRole;
  phone_number: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserListResponse {
  items: AdminUser[];
  total: number;
}

export interface UserListParams {
  skip?: number;
  limit?: number;
  role?: UserRole;
  search?: string;
}

export interface UserRoleUpdatePayload {
  role: "student" | "organizer";
}

export interface UserActiveUpdatePayload {
  is_active: boolean;
}

export async function getUsers(
  params: UserListParams = {},
): Promise<UserListResponse> {
  const query = new URLSearchParams();

  if (params.skip !== undefined) {
    query.set("skip", String(params.skip));
  }

  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  if (params.role) {
    query.set("role", params.role);
  }

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const queryString = query.toString();

  return apiRequest<UserListResponse>(
    `/admin/users${queryString ? `?${queryString}` : ""}`,
  );
}

export async function updateUserRole(
  userId: number,
  payload: UserRoleUpdatePayload,
): Promise<AdminUser> {
  return apiRequest<AdminUser>(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateUserActive(
  userId: number,
  payload: UserActiveUpdatePayload,
): Promise<AdminUser> {
  return apiRequest<AdminUser>(`/admin/users/${userId}/active`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// export async function deleteUser(userId: number): Promise<void> {
//   return apiRequest<void>(`/admin/users/${userId}`, {
//     method: "DELETE",
//   });
// }

export async function removeRegistration(
  registrationId: number,
): Promise<void> {
  return apiRequest<void>(`/admin/registrations/delete/${registrationId}`, {
    method: "DELETE",
  });
}
