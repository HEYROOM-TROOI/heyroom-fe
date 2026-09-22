import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "Vui lòng nhập tên của bạn").max(100),
    lastName: z.string().trim().max(100).optional(),
    email: z.string().trim().email("Email không hợp lệ"),
    phone: z
      .string()
      .trim()
      .regex(/^(0\d{9}|\+84\d{9}|\+?[1-9]\d{9,14})$/, "Số điện thoại không hợp lệ"),
    password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự").max(128),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Mật khẩu xác nhận chưa khớp",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
