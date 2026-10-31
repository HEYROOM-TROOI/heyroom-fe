import { z } from "zod";

/**
 * Room validation schemas as locale factories (FE-I18N-01): forms pass
 * `useLocale()` so messages follow the page language. The `vi` wording below
 * is the source of truth.
 */
const VI = {
  propertyRequired: "Vui lòng chọn tài sản",
  buildingInvalid: "Tòa nhà không hợp lệ",
  nameRequired: "Vui lòng nhập tên phòng",
  areaPositive: "Diện tích phải lớn hơn 0",
} as const;

const EN: Record<keyof typeof VI, string> = {
  propertyRequired: "Select a property",
  buildingInvalid: "Invalid building",
  nameRequired: "Enter a room name",
  areaPositive: "Area must be greater than 0",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createRoomCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    propertyId: z.string().uuid(t("propertyRequired")),
    buildingId: z.string().uuid(t("buildingInvalid")).optional(),
    name: z.string().trim().min(1, t("nameRequired")).max(200),
    floor: z.number().int().min(-10).max(300).nullable().optional(),
    areaM2: z.number().positive().nullable().optional(),
    capacity: z.number().int().min(1).max(100),
    monthlyRent: z.number().min(0),
    status: z.enum(["VACANT", "RESERVED", "OCCUPIED", "MAINTENANCE"]),
    publicVisibility: z.enum(["PRIVATE", "PUBLIC"]),
  });
}

export type RoomCreateFormValues = z.infer<ReturnType<typeof createRoomCreateSchema>>;

export function createRoomEditSchema(locale: "vi" | "en" = "vi") {
  return createRoomCreateSchema(locale)
    .omit({ propertyId: true })
    .extend({ code: z.string().min(1) });
}

export type RoomEditFormValues = z.infer<ReturnType<typeof createRoomEditSchema>>;

export function createPropertyRoomCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return createRoomCreateSchema(locale).extend({
    floor: z.number().int().min(-10).max(300),
    areaM2: z.number().positive(t("areaPositive")),
  });
}

export type PropertyRoomCreateFormValues = z.infer<
  ReturnType<typeof createPropertyRoomCreateSchema>
>;

/** Static `vi` fallbacks kept for unconverted imports; forms should use the factories. */
export const roomCreateSchema = createRoomCreateSchema();
export const roomEditSchema = createRoomEditSchema();
export const propertyRoomCreateSchema = createPropertyRoomCreateSchema();
