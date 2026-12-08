// src/pages/RegisterPage.tsx

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookOpen,
  Building2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  User,
  UserRound,
} from "lucide-react";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { AlertMessage } from "../components/AlertMessage";
import {
  faculties,
  FIELD_TO_FACULTY,
  fieldsOfStudy,
  getFieldsByFaculty,
  type Faculty,
  type FieldOfStudy,
} from "../constants/academic";

// Validation schema

const persianNameRegex = /^[\u0600-\u06FF\s]+$/;

const removeInvalidNameCharacters = (value: string) =>
  value.replace(/[^\u0600-\u06FF\s]/g, "");

const allowOnlyDigits = (value: string) =>
  value.replace(/[^0-9]/g, "").slice(0, 11);

const validatePersianName = (
  value: string,
  field: string,
  ctx: z.RefinementCtx,
) => {
  if (!persianNameRegex.test(value)) {
    ctx.addIssue({
      code: "custom",
      message: `${field} نباید شامل کاراکتر غیرمجاز باشد`,
    });
  }
};

const isValidNationalCode = (code: string): boolean => {
  if (!/^\d{10}$/.test(code)) return false;

  if (/^(\d)\1{9}$/.test(code)) return false;

  const digits = code.split("").map(Number);

  const sum = digits.slice(0, 9).reduce((total, digit, index) => {
    return total + digit * (10 - index);
  }, 0);

  const remainder = sum % 11;
  const checkDigit = digits[9];

  return remainder < 2
    ? checkDigit === remainder
    : checkDigit === 11 - remainder;
};

const registerSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(3, "نام باید حداقل ۳ حرف فارسی باشد")
      .max(32, "نام نباید بیشتر از ۳۲ کاراکتر باشد")
      .superRefine((value, ctx) => {
        validatePersianName(value, "نام", ctx);
      }),

    last_name: z
      .string()
      .trim()
      .min(3, "نام خانوادگی باید حداقل ۳ حرف فارسی باشد")
      .max(32, "نام خانوادگی نباید بیشتر از ۳۲ کاراکتر باشد")
      .superRefine((value, ctx) => {
        validatePersianName(value, "نام خانوادگی", ctx);
      }),

    email: z.string().trim().email("لطفاً یک آدرس ایمیل معتبر وارد کنید"),

    phone_number: z
      .string()
      .regex(/^09\d{9}$/, "شماره تلفن باید ۱۱ رقم و با ۰۹ شروع شود"),

    password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر داشته باشد"),

    confirmPassword: z.string(),

    student_number: z.string().regex(/^\d{11}$/, "شماره دانشجویی معتبر نیست"),

    national_code: z.string().refine(isValidNationalCode, "کد ملی معتبر نیست"),

    faculty: z.enum(faculties, {
      error: "لطفاً دانشکده خود را انتخاب کنید",
    }),

    field_of_study: z.enum(fieldsOfStudy, {
      error: "لطفاً رشته تحصیلی خود را انتخاب کنید",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  })
  .refine((data) => FIELD_TO_FACULTY[data.field_of_study] === data.faculty, {
    message: "رشته تحصیلی انتخاب‌ شده با دانشکده انتخابی مطابقت ندارد",
    path: ["field_of_study"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      password: "",
      confirmPassword: "",
      student_number: "",
      national_code: "",
      faculty: undefined,
      field_of_study: undefined,
    },
  });

  // Faculty and field selection
  const selectedFaculty = watch("faculty");

  const availableFields = getFieldsByFaculty(selectedFaculty);

  const handleFacultyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const faculty = event.target.value as Faculty | "";

    setValue("faculty", faculty as Faculty, {
      shouldValidate: true,
      shouldDirty: true,
    });

    // Reset field whenever faculty changes
    setValue("field_of_study", undefined as unknown as FieldOfStudy, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // Error handling
  const closeServerError = useCallback(() => {
    clearErrors("root.server");
  }, [clearErrors]);

  // Form submission
  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    clearErrors("root.server");

    try {
      const payload = {
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        email: data.email.trim(),
        phone_number: data.phone_number,
        password: data.password,
        student_number: data.student_number,
        national_code: data.national_code,
        faculty: data.faculty,
        field_of_study: data.field_of_study,
      };

      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const detail = result?.detail;

        let errorMessage = "ثبت‌ نام انجام نشد. لطفاً دوباره تلاش کنید.";

        if (typeof detail === "string") {
          errorMessage = detail;
        } else if (Array.isArray(detail)) {
          errorMessage = detail
            .map((item) => item.msg)
            .filter(Boolean)
            .join(" - ");
        }

        throw new Error(errorMessage);
      }

      // Navigate to login with backend success message
      navigate("/login", {
        state: {
          successMessage: result.message,
        },
      });
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error instanceof Error ? error.message : "خطای غیرمنتظره‌ای رخ داد.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full h-10 text-sm bg-gray-50 border rounded-md outline-none transition-all duration-200 placeholder:text-gray-400 ${
      hasError
        ? "border-red-500 focus:ring-3 focus:ring-red-100 bg-red-50/30"
        : "border-gray-200 hover:border-gray-300 focus:bg-white focus:border-blue-700 focus:ring-3 focus:ring-blue-700/10"
    }`;

  const labelClass = "block text-sm font-semibold text-gray-700 mb-2";

  const errorClass = "text-xs text-red-600 mt-2";

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-4 py-10"
    >
      {/* Server Error */}
      {errors.root?.server && (
        <AlertMessage
          type="error"
          title="ثبت‌ نام ناموفق بود"
          message={errors.root.server.message ?? "خطای ناشناخته"}
          onClose={closeServerError}
          duration={5000}
          maxWidth="max-w-xl"
        />
      )}

      <div className="w-full max-w-xl border border-gray-200 bg-white rounded-md shadow-xs p-7">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-9">
          <h1 className="text-[18px] font-bold text-gray-900 tracking-tight">
            ایجاد حساب کاربری
          </h1>

          <p className="text-sm text-gray-500 mt-1 leading-7">
            برای ثبت ‌نام در سامانه، اطلاعات خود را وارد کنید.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* First name and last name */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>نام</label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("first_name")}
                  onChange={(e) => {
                    const value = removeInvalidNameCharacters(e.target.value);
                    setValue("first_name", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  placeholder="نام"
                  className={`${inputClass(!!errors.first_name)} pr-10`}
                />
              </div>

              {errors.first_name && (
                <p className={errorClass}>{errors.first_name.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>نام خانوادگی</label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("last_name")}
                  onChange={(e) => {
                    const value = removeInvalidNameCharacters(e.target.value);
                    setValue("last_name", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  placeholder="نام خانوادگی"
                  className={`${inputClass(!!errors.last_name)} pr-10`}
                />
              </div>

              {errors.last_name && (
                <p className={errorClass}>{errors.last_name.message}</p>
              )}
            </div>
          </div>

          {/* Email and student number */}

          {/* Email and phone number */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>ایمیل</label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("email")}
                  type="email"
                  dir="ltr"
                  placeholder="example@email.com"
                  className={`${inputClass(!!errors.email)} pl-10`}
                />
              </div>

              {errors.email && (
                <p className={errorClass}>{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>شماره تلفن همراه</label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("phone_number")}
                  type="tel"
                  inputMode="numeric"
                  maxLength={11}
                  dir="ltr"
                  onChange={(e) => {
                    const value = e.target.value
                      .replace(/[^0-9]/g, "")
                      .slice(0, 11);
                    setValue("phone_number", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }}
                  placeholder="09123456789"
                  className={`${inputClass(!!errors.phone_number)} pl-10`}
                />
              </div>

              {errors.phone_number && (
                <p className={errorClass}>{errors.phone_number.message}</p>
              )}
            </div>
          </div>

          {/* Student number and national code */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>شماره دانشجویی</label>

              <input
                {...register("student_number")}
                type="text"
                inputMode="numeric"
                maxLength={11}
                dir="ltr"
                onChange={(e) => {
                  const value = allowOnlyDigits(e.target.value);
                  setValue("student_number", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
                placeholder="01234567890"
                className={`${inputClass(!!errors.student_number)} px-4`}
              />

              {errors.student_number && (
                <p className={errorClass}>{errors.student_number.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>کد ملی</label>

              <input
                {...register("national_code")}
                type="text"
                inputMode="numeric"
                maxLength={10}
                dir="ltr"
                onChange={(e) => {
                  const value = allowOnlyDigits(e.target.value).slice(0, 10);
                  setValue("national_code", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
                placeholder="0123456789"
                className={`${inputClass(!!errors.national_code)} px-4`}
              />

              {errors.national_code && (
                <p className={errorClass}>{errors.national_code.message}</p>
              )}
            </div>
          </div>

          {/* Faculty and  Field of study */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>دانشکده</label>

              <div className="relative">
                <Building2
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                  {...register("faculty")}
                  onChange={handleFacultyChange}
                  className={`${inputClass(!!errors.faculty)} cursor-pointer pr-10`}
                >
                  <option value="">انتخاب دانشکده</option>

                  {faculties.map((faculty) => (
                    <option key={faculty} value={faculty}>
                      {faculty}
                    </option>
                  ))}
                </select>
              </div>

              {errors.faculty && (
                <p className={errorClass}>{errors.faculty.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>رشته تحصیلی</label>

              <div className="relative">
                <BookOpen
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <select
                  {...register("field_of_study")}
                  disabled={!selectedFaculty}
                  className={`${inputClass(!!errors.field_of_study)} pr-10 disabled:cursor-not-allowed cursor-pointer disabled:bg-gray-100 disabled:text-gray-400`}
                >
                  <option value="">
                    {selectedFaculty
                      ? "انتخاب رشته تحصیلی"
                      : "ابتدا دانشکده را انتخاب کنید"}
                  </option>

                  {availableFields.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>
              </div>

              {errors.field_of_study && (
                <p className={errorClass}>{errors.field_of_study.message}</p>
              )}
            </div>
          </div>

          {/* Password and confirm password */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>رمز عبور</label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="حداقل ۸ کاراکتر"
                  className={`${inputClass(!!errors.password)} text-left px-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute cursor-pointer right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={
                    showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {errors.password && (
                <p className={errorClass}>{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>تکرار رمز عبور</label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  {...register("confirmPassword")}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="تکرار رمز عبور"
                  className={`${inputClass(!!errors.confirmPassword)} text-left px-10`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 cursor-pointer top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={
                    showConfirmPassword
                      ? "مخفی کردن تکرار رمز عبور"
                      : "نمایش تکرار رمز عبور"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className={errorClass}>{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 flex items-center justify-center bg-blue-700 text-white rounded-md text-sm font-semibold hover:bg-blue-800 active:bg-blue-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
          >
            {isSubmitting ? "در حال ثبت‌ نام..." : "ایجاد حساب کاربری"}
          </button>

          <div className="mt-7 pt-5 border-t border-gray-100 flex flex-col items-center gap-3 text-sm">
            <span className="flex items-center gap-1">
              <p>حساب کاربری دارید؟</p>

              <Link
                to="/login"
                className="font-semibold text-blue-700 hover:text-blue-800 transition-colors"
              >
                ورود
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
