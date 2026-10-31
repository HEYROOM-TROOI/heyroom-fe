import { z } from "zod";

/**
 * Bed validation schemas as locale factories (FE-I18N-01): forms pass
 * `useLocale()` so messages follow the page language. The `vi` wording below
 * is the source of truth.
 */
const VI = {
  roomRequired: "Vui lòng chọn phòng",
  nameRequired: "Vui lòng nhập tên giường",
} as const;

const EN: Record<keyof typeof VI, string> = {
  roomRequired: "Select a room",
  nameRequired: "Enter a bed name",
};

const MESSAGES = { vi: VI, en: EN } as const;

export function createBedCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    roomId: z.string().uuid(t("roomRequired")),
    name: z.string().trim().min(1, t("nameRequired")).max(200),
    status: z.enum(["AVAILABLE", "RESERVED", "OCCUPIED", "MAINTENANCE"]),
  });
}

export type BedCreateFormValues = z.infer<ReturnType<typeof createBedCreateSchema>>;

export function createBedEditSchema(locale: "vi" | "en" = "vi") {
  return createBedCreateSchema(locale).extend({ code: z.string().min(1) });
}

export type BedEditFormValues = z.infer<ReturnType<typeof createBedEditSchema>>;

/** Static `vi` fallbacks kept for unconverted imports; forms should use the factories. */
export const bedCreateSchema = createBedCreateSchema();
export const bedEditSchema = createBedEditSchema();
