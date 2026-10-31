import { z } from "zod";

/**
 * Apartment validation schemas as locale factories (FE-I18N-01): forms pass
 * `useLocale()` so messages follow the page language. The `vi` wording below
 * is the source of truth.
 */
const VI = {
  buildingRequired: "Vui lòng chọn tòa nhà",
  nameRequired: "Vui lòng nhập tên căn hộ",
  codeRequired: "Vui lòng nhập mã căn hộ",
} as const;

const EN: Record<keyof typeof VI, string> = {
  buildingRequired: "Select a building",
  nameRequired: "Enter an apartment name",
  codeRequired: "Enter an apartment code",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createApartmentCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    buildingId: z.string().min(1, t("buildingRequired")),
    name: z.string().min(1, t("nameRequired")),
    code: z.string().min(1, t("codeRequired")),
    floor: z.number().optional(),
    status: z.enum(["active", "inactive"]),
  });
}

export type ApartmentCreateFormValues = z.infer<
  ReturnType<typeof createApartmentCreateSchema>
>;

export function createApartmentEditSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    buildingId: z.string().min(1, t("buildingRequired")),
    name: z.string().min(1, t("nameRequired")),
    code: z.string().min(1, t("codeRequired")),
    floor: z.number().optional(),
    status: z.enum(["active", "inactive"]),
  });
}

export type ApartmentEditFormValues = z.infer<ReturnType<typeof createApartmentEditSchema>>;

/** Static `vi` fallbacks kept for unconverted imports; forms should use the factories. */
export const apartmentCreateSchema = createApartmentCreateSchema();
export const apartmentEditSchema = createApartmentEditSchema();
