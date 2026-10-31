import { z } from "zod";

/**
 * Property validation schemas as locale factories (FE-I18N-01): forms pass
 * `useLocale()` so messages follow the page language. The `vi` wording below
 * is the source of truth.
 */
const VI = {
  nameRequired: "Vui lòng nhập tên tài sản",
  addressRequired: "Vui lòng nhập địa chỉ",
  cityRequired: "Vui lòng nhập thành phố",
} as const;

const EN: Record<keyof typeof VI, string> = {
  nameRequired: "Enter a property name",
  addressRequired: "Enter an address",
  cityRequired: "Enter a city",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createPropertyCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    name: z.string().trim().min(1, t("nameRequired")).max(200),
    propertyType: z.enum(["HOUSE", "MINI_APARTMENT", "DORM", "OTHER"]),
    addressLine: z.string().trim().min(1, t("addressRequired")).max(500),
    city: z.string().trim().min(1, t("cityRequired")).max(100),
    district: z.string().max(100).nullable().optional(),
    ward: z.string().max(100).nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
  });
}

export type PropertyCreateFormValues = z.infer<ReturnType<typeof createPropertyCreateSchema>>;

export function createPropertyEditSchema(locale: "vi" | "en" = "vi") {
  return createPropertyCreateSchema(locale).extend({ code: z.string().min(1) });
}

export type PropertyEditFormValues = z.infer<ReturnType<typeof createPropertyEditSchema>>;

/** Static `vi` fallbacks kept for unconverted imports; forms should use the factories. */
export const propertyCreateSchema = createPropertyCreateSchema();
export const propertyEditSchema = createPropertyEditSchema();
