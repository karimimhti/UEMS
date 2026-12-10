// src/components/LoginPage.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";

import { AlertMessage1 } from "../components/AlertMessage";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useAuthStore } from "../stores/authStore";

// Validation Schema
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "وارد کردن ایمیل الزامی است.")
    .email("فرمت ایمیل معتبر نیست."),

  password: z.string().min(1, "وارد کردن رمز عبور الزامی است."),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
  successMessage?: string;
}

export function LoginPage() {
  useDocumentTitle("ورود");
  const login = useAuthStore((s) => s.login);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as LoginLocationState | null;

  const redirectTo = locationState?.from
    ? `${locationState.from.pathname ?? "/"}${locationState.from.search ?? ""}${locationState.from.hash ?? ""}`
    : "/dashboard";

  const [showPassword, setShowPassword] = useState(false);

  const [successMessage, setSuccessMessage] = useState<string | null>(
    locationState?.successMessage ?? null,
  );

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect authenticated users
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, redirectTo]);

  // Clear navigation state after consuming the message
  useEffect(() => {
    if (successMessage) {
      navigate(location.pathname + location.search + location.hash, {
        replace: true,
        state: null,
      });
    }
  }, []);

  // Login Submit
  const onSubmit = async (data: LoginFormData) => {
    clearErrors("root.server");

    try {
      await login(data.email, data.password);

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError("root.server", {
        type: "server",
        message:
          err instanceof Error ? err.message : "خطای غیر منتظره‌ای رخ داد.",
      });
    }
  };

  // Input Styles
  const inputClass = (hasError: boolean) =>
    `w-full h-10 text-sm text-left bg-gray-50 border rounded-md outline-none transition-all duration-200 placeholder:text-gray-400 ${
      hasError
        ? "border-red-500 focus:ring-3 focus:ring-red-100 bg-red-50/30"
        : "border-gray-200 hover:border-gray-300 focus:bg-white focus:border-blue-700 focus:ring-3 focus:ring-blue-700/10"
    }`;

  if (isLoading || isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 gap-4">
        <LoaderCircle
          size={36}
          className="text-black animate-spin"
          strokeWidth={2}
        />

        <p className="text-sm text-gray-600">...لطفاً صبر کنید</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4 py-10"
      dir="rtl"
    >
      {/* Success Message */}
      {successMessage && (
        <div className="mb-2 w-full max-w-sm">
          <AlertMessage1
            type="success"
            message={successMessage}
            onClose={() => setSuccessMessage(null)}
            icon={false}
          />
        </div>
      )}

      {/* Server Error */}
      {errors.root?.server && (
        <div className="mb-2 w-full max-w-sm">
          <AlertMessage1
            type="error"
            message={errors.root.server.message ?? "خطای ناشناخته"}
            onClose={() => clearErrors("root.server")}
            icon={false}
          />
        </div>
      )}

      {/* Login Card */}
      <div className="w-full max-w-sm border border-gray-200 bg-white rounded-md shadow-xs p-6">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-9">
          <h1 className="text-[18px] font-bold text-gray-900 tracking-tight">
            ورود به سامانه
          </h1>

          <p className="text-sm text-gray-500 mt-1 leading-7">
            برای ورود، اطلاعات حساب کاربری خود را وارد کنید.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              آدرس ایمیل
            </label>

            <div className="relative">
              <input
                id="email"
                type="email"
                {...register("email")}
                className={`${inputClass(!!errors.email)} pl-11 pr-4`}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
              />

              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            {errors.email && (
              <p className="text-xs text-red-600 mt-2">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              رمز عبور
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                {...register("password")}
                className={`${inputClass(!!errors.password)} pl-11 pr-11`}
                placeholder="••••••••"
                aria-invalid={!!errors.password}
              />

              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 rounded-md transition-colors cursor-pointer"
                aria-label={
                  showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                }
                title={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {errors.password && (
              <p className="text-xs text-red-600 mt-2">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 flex items-center justify-center bg-blue-700 text-white rounded-md text-sm font-semibold hover:bg-blue-800 active:bg-blue-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
          >
            {isSubmitting ? "در حال ورود..." : "ورود به حساب کاربری"}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-7 pt-5 border-t border-gray-100 flex flex-col items-center gap-3 text-sm">
          <Link
            to="/forgot-password"
            className="text-gray-500 hover:text-black transition-colors"
          >
            فراموشی رمز عبور؟
          </Link>

          <span className="flex items-center gap-1">
            <p>حساب کاربری ندارید؟</p>

            <Link
              to="/register"
              className="font-semibold text-blue-700 hover:text-blue-800 transition-colors"
            >
              ثبت نام
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
