// src/api/auth.ts

import type { LoginResponse, User } from "../types/auth";
import { apiRequest } from "./client";

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData,
  });
}

export async function register(payload: {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  password: string;
  student_number: string;
  national_code: string;
  faculty: string;
  field_of_study: string;
}): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMe(): Promise<User> {
  return apiRequest<User>("/auth/me");
}
