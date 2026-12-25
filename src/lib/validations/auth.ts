import { z } from "zod";

/**
 * Auth validation schemas as factories (FE-I18N-01 §5.3.5): forms pass the
 * current locale's translate function so messages follow the page language.
 * `vi` catalogs are the source wording (validation.auth.*).
 */
export type ValidationTranslate = (key: string) => string;

const VI = {
  emailInvalid: "Email không hợp lệ",
  passwordMin: "Mật khẩu tối thiểu 6 ký tự",
  passwordMin8: "Mật khẩu cần ít nhất 8 ký tự",
  confirmPasswordMismatch: "Mật khẩu xác nhận chưa khớp",
  nameRequired: "Vui lòng nhập tên của bạn",
  phoneInvalid: "Số điện thoại không hợp lệ",
  otpInvalid: "Mã xác thực gồm 6 chữ số",
} as const;

export function createLoginSchema(
  t: ValidationTranslate = (key) => VI[key as keyof typeof VI] ?? key,
) {
  return z.object({
    email: z.string().email(t("emailInvalid")),
    password: z.string().min(6, t("passwordMin")),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;

export function createRegisterSchema(
  t: ValidationTranslate = (key) => VI[key as keyof typeof VI] ?? key,
) {
  return z
    .object({
      firstName: z.string().trim().min(1, t("nameRequired")).max(100),
      lastName: z.string().trim().max(100).optional(),
      email: z.string().trim().email(t("emailInvalid")),
      phone: z
        .string()
        .trim()
        .regex(/^(0\d{9}|\+84\d{9}|\+?[1-9]\d{9,14})$/, t("phoneInvalid")),
      password: z.string().min(8, t("passwordMin8")).max(128),
      confirmPassword: z.string(),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: t("confirmPasswordMismatch"),
      path: ["confirmPassword"],
    });
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;

// The verification email is fixed by the registration flow (query param) and
// is not user-editable here, so the form only owns the OTP code itself.
export function createVerifyEmailSchema(
  t: ValidationTranslate = (key) => VI[key as keyof typeof VI] ?? key,
) {
  return z.object({
    code: z.string().regex(/^\d{6}$/, t("otpInvalid")),
  });
}

export type VerifyEmailFormValues = z.infer<ReturnType<typeof createVerifyEmailSchema>>;

export function createForgotPasswordSchema(
  t: ValidationTranslate = (key) => VI[key as keyof typeof VI] ?? key,
) {
  return z.object({ email: z.string().trim().toLowerCase().email(t("emailInvalid")) });
}

export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;

export function createResetPasswordSchema(
  t: ValidationTranslate = (key) => VI[key as keyof typeof VI] ?? key,
) {
  return z
    .object({
      code: z.string().regex(/^\d{6}$/, t("otpInvalid")),
      password: z.string().min(8, t("passwordMin8")).max(128),
      confirmPassword: z.string(),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: t("confirmPasswordMismatch"),
      path: ["confirmPassword"],
    });
}

export type ResetPasswordFormValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;

/** Static `vi` fallbacks kept for non-converted imports; forms should use the factories. */
export const loginSchema = createLoginSchema();
export const registerSchema = createRegisterSchema();
export const verifyEmailSchema = createVerifyEmailSchema();
