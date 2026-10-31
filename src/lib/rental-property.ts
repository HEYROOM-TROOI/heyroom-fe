import type { PropertyType } from "@/api/models";
import type { AppLocale } from "@/i18n/routing";

export type RentalExperience = "WHOLE_HOUSE" | "BY_ROOM";

/**
 * Locale-aware label lookups (FE-I18N-01). The `vi` wording is the source of
 * truth; callers pass the current locale (default `vi` keeps the historical
 * one-argument callsites rendering Vietnamese).
 */
const PROPERTY_TYPE_LABELS: Record<PropertyType, Record<AppLocale, string>> = {
  HOUSE: { vi: "Nhà cho thuê", en: "Rental house" },
  MINI_APARTMENT: { vi: "Tòa nhà nhiều tầng", en: "Multi-storey rental building" },
  DORM: { vi: "Dãy trọ một tầng", en: "Single-storey dormitory" },
  OTHER: { vi: "Tài sản cho thuê khác", en: "Other rental property" },
};

const RENTAL_EXPERIENCE_LABELS: Record<RentalExperience, Record<AppLocale, string>> = {
  WHOLE_HOUSE: { vi: "Cho thuê nguyên căn", en: "Whole-house rental" },
  BY_ROOM: { vi: "Cho thuê theo phòng", en: "Per-room rental" },
};

export function propertyTypeLabel(type: PropertyType, locale: AppLocale = "vi"): string {
  return PROPERTY_TYPE_LABELS[type][locale];
}

export function rentalExperienceFor(
  type: PropertyType,
  roomCount: number,
  buildingCount: number,
): RentalExperience {
  if (type === "MINI_APARTMENT" || type === "DORM" || roomCount > 1 || buildingCount > 0) {
    return "BY_ROOM";
  }
  return "WHOLE_HOUSE";
}

export function rentalExperienceLabel(
  experience: RentalExperience,
  locale: AppLocale = "vi",
): string {
  return RENTAL_EXPERIENCE_LABELS[experience][locale];
}
