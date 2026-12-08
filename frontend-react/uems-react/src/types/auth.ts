// src/types/auth.ts

export type UserRole = "student" | "organizer" | "admin";

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  student_number: string | null;
  national_code: string;
  role: UserRole;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}
