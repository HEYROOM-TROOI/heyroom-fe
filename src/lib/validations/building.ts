import { z } from "zod";

/**
 * Building validation schemas as locale factories (FE-I18N-01): forms pass
 * `useLocale()` so messages follow the page language. The `vi` wording below
 * is the source of truth.
 */
const VI = {
  propertyRequired: "Vui lòng chọn tài sản",
  nameRequired: "Vui lòng nhập tên tòa nhà",
} as const;

const EN: Record<keyof typeof VI, string> = {
  propertyRequired: "Select a property",
  nameRequired: "Enter a building name",
};

const MESSAGES = { vi: VI, en: EN } as const;

const status = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);

export function createBuildingCreateSchema(locale: "vi" | "en" = "vi") {
  const t = (key: keyof typeof VI) => MESSAGES[locale][key];
  return z.object({
    propertyId: z.string().uuid(t("propertyRequired")),
    name: z.string().trim().min(1, t("nameRequired")).max(200),
    floorCount: z.number().int().min(1).max(300).nullable().optional(),
    addressOverride: z.string().max(500).nullable().optional(),
    status,
  });
}

export type BuildingCreateFormValues = z.infer<ReturnType<typeof createBuildingCreateSchema>>;

export function createBuildingEditSchema(locale: "vi" | "en" = "vi") {
  return createBuildingCreateSchema(locale)
    .omit({ propertyId: true })
    .extend({ code: z.string().min(1) });
}

export type BuildingEditFormValues = z.infer<ReturnType<typeof createBuildingEditSchema>>;

/** Static `vi` fallbacks kept for unconverted imports; forms should use the factories. */
export const buildingCreateSchema = createBuildingCreateSchema();
export const buildingEditSchema = createBuildingEditSchema();
