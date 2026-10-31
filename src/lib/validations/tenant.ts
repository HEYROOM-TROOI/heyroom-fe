import { z } from "zod";

/**
 * Tenant/Resident validation schemas as factories (FE-I18N-01 §5.3.5):
 * `vi` wording is the source of truth; forms pass the current locale so
 * messages follow the page language.
 */

type Locale = "vi" | "en";

const VI = {
  fullNameRequired: "Vui lòng nhập họ tên",
  emailInvalid: "Email không hợp lệ",
  phoneRequired: "Vui lòng nhập số điện thoại",
  nationalIdRequired: "Vui lòng nhập CCCD/CMND",
  bedRequired: "Vui lòng chọn ít nhất một giường",
  fullNameEditRequired: "Họ và tên là bắt buộc",
} as const;

const EN: Record<keyof typeof VI, string> = {
  fullNameRequired: "Please enter the full name",
  emailInvalid: "Invalid email address",
  phoneRequired: "Please enter the phone number",
  nationalIdRequired: "Please enter the ID number (CCCD/CMND)",
  bedRequired: "Please select at least one bed",
  fullNameEditRequired: "Full name is required",
};

function message(locale: Locale, key: keyof typeof VI): string {
  return (locale === "en" ? EN : VI)[key];
}

export function createTenantCreateSchema(locale: Locale = "vi") {
  return z.object({
    fullName: z.string().min(1, message(locale, "fullNameRequired")).max(200),
    email: z
      .string()
      .email(message(locale, "emailInvalid"))
      .max(255)
      .optional()
      .or(z.literal("")),
    phone: z.string().min(1, message(locale, "phoneRequired")).max(25),
    nationalId: z.string().min(1, message(locale, "nationalIdRequired")).max(50),
    dateOfBirth: z.string().optional(),
    nationality: z.string().max(100).optional(),
    job: z.string().max(255).optional(),
    moveInAt: z.string().optional(),
    emergencyContactName: z.string().max(200).optional(),
    emergencyContactPhone: z.string().max(25).optional(),
    emergencyContactRelationship: z.string().max(100).optional(),
    buildingId: z.string().optional(),
    apartmentId: z.string().optional(),
    roomId: z.string().optional(),
    bedIds: z.array(z.string()).min(1, message(locale, "bedRequired")),
  });
}

export function createTenantEditSchema(locale: Locale = "vi") {
  return z.object({
    full_name: z.string().min(1, message(locale, "fullNameEditRequired")),
    email: z
      .string()
      .email(message(locale, "emailInvalid"))
      .optional()
      .or(z.literal(""))
      .nullable(),
    phone: z.string().max(25).optional().nullable(),
    id_number: z.string().max(50).optional().nullable(),
    date_of_birth: z.string().optional().nullable(),
    gender: z.string().max(20).optional().nullable(),
    emergency_contact_name: z.string().optional().nullable(),
    emergency_contact_phone: z.string().optional().nullable(),
    emergency_contact_relation: z.string().optional().nullable(),
    version: z.number(),
  });
}

export type TenantCreateFormValues = z.infer<ReturnType<typeof createTenantCreateSchema>>;
export type TenantEditFormValues = z.infer<ReturnType<typeof createTenantEditSchema>>;

/** Static `vi` fallbacks kept for non-converted imports; forms should use the factories. */
export const tenantCreateSchema = createTenantCreateSchema();
export const tenantEditSchema = createTenantEditSchema();
