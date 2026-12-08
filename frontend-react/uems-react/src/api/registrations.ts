// src/api/registrations.ts

import { apiRequest } from "./client";

import type { Event, RegistrationStatus, UserSummary } from "./event";

export interface Registration {
  id: number;
  user_id: number;
  event_id: number;
  status: RegistrationStatus;
  created_at: string;
}

export interface MyRegistration extends Registration {
  queue_position: number | null;
  event: Event;
}

export interface RegistrationWithUser extends Registration {
  user: UserSummary;
}

export async function registerEvent(eventId: number): Promise<Registration> {
  return apiRequest<Registration>(`/registrations/events/${eventId}`, {
    method: "POST",
  });
}

export async function cancelRegistration(eventId: number): Promise<void> {
  return apiRequest<void>(`/registrations/events/${eventId}`, {
    method: "DELETE",
  });
}

export async function getMyRegistrations(): Promise<MyRegistration[]> {
  return apiRequest<MyRegistration[]>("/registrations/me");
}
