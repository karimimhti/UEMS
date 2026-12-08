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

  const response = await fetch("/api/v1/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData,
  });

  if (!response.ok) {
    let detail = "";

    try {
      const data = await response.json();

      if (typeof data.detail === "string") {
        detail = data.detail;
      }
    } catch {
      // Ignore invalid JSON response
    }

    const messages: Record<number, string> = {
      400: "اطلاعات وارد شده معتبر نیست.",
      401: "ایمیل یا رمز عبور اشتباه است.",
      403: "دسترسی به حساب کاربری شما امکان‌ پذیر نیست.",
      404: "سرویس ورود در دسترس نیست.",
      422: "اطلاعات ارسال‌ شده معتبر نیست.",
      429: "تعداد درخواست‌ های شما بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.",
      500: "خطای داخلی سرور رخ داده است. لطفاً بعداً تلاش کنید.",
      502: "ارتباط با سرور برقرار نشد.",
      503: "سرویس موقتاً در دسترس نیست.",
    };

    throw new Error(
      messages[response.status] ??
        "ورود به حساب کاربری انجام نشد. لطفاً دوباره تلاش کنید.",
    );
  }

  return response.json();
}

export async function getMe(): Promise<User> {
  return apiRequest<User>("/auth/me");
}
