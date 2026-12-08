// src/api/event.ts

import { apiRequest } from "./client";

export type EventCategory =
  | "کارگاه"
  | "سمینار"
  | "مسابقه"
  | "بازدید علمی"
  | "سایر";

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export type RegistrationStatus = "confirmed" | "waitlisted";

export interface UserSummary {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  student_number: string | null;
}

export interface Event {
  id: number;
  title: string;
  description: string | null;
  category: EventCategory;
  start_time: string;
  end_time: string;
  location: string;
  capacity: number;
  organizer_id: number;
  is_cancelled: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventWithCapacity extends Event {
  confirmed_count: number;
  waitlisted_count: number;
  remaining_capacity: number;
  organizer: UserSummary;
}

export interface EventListResponse {
  items: EventWithCapacity[];
  total: number;
}

export interface EventListParams {
  skip?: number;
  limit?: number;
  search?: string;
  category?: EventCategory;
  event_status?: EventStatus;
  mine_only?: boolean;
}

export interface EventPayload {
  title: string;
  description: string | null;
  category: EventCategory;
  start_time: string;
  end_time: string;
  location: string;
  capacity: number;
}

export type EventUpdatePayload = Partial<EventPayload>;

export interface RegistrationWithUser {
  id: number;
  user_id: number;
  event_id: number;
  status: RegistrationStatus;
  created_at: string;
  user: UserSummary;
}

export interface EventParticipantsResponse {
  confirmed: RegistrationWithUser[];
  waitlisted: RegistrationWithUser[];
}

function buildEventQuery(params: EventListParams): string {
  const query = new URLSearchParams();

  if (params.skip !== undefined) query.set("skip", String(params.skip));
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.event_status) {
    query.set("event_status", params.event_status);
  }
  if (params.mine_only !== undefined) {
    query.set("mine_only", String(params.mine_only));
  }

  return query.toString();
}

export async function getPublicEvents(
  params: EventListParams = {},
): Promise<EventListResponse> {
  const query = buildEventQuery(params);

  return apiRequest<EventListResponse>(`/events${query ? `?${query}` : ""}`);
}

export async function getManageEvents(
  params: EventListParams = {},
): Promise<EventListResponse> {
  const query = buildEventQuery(params);

  return apiRequest<EventListResponse>(
    `/events/manage${query ? `?${query}` : ""}`,
  );
}

export async function getEvent(eventId: number): Promise<EventWithCapacity> {
  return apiRequest<EventWithCapacity>(`/events/${eventId}`);
}

export async function createEvent(payload: EventPayload): Promise<Event> {
  return apiRequest<Event>("/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateEvent(
  eventId: number,
  payload: EventUpdatePayload,
): Promise<Event> {
  return apiRequest<Event>(`/events/${eventId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function cancelEvent(eventId: number): Promise<Event> {
  return apiRequest<Event>(`/events/${eventId}/cancel`, {
    method: "POST",
  });
}

export async function getEventParticipants(
  eventId: number,
): Promise<EventParticipantsResponse> {
  return apiRequest<EventParticipantsResponse>(
    `/events/${eventId}/participants`,
  );
}
