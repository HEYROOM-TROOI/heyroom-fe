import type { PropertyType } from "@/api/models";

export type RentalExperience = "WHOLE_HOUSE" | "BY_ROOM";

const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  HOUSE: "Nhà cho thuê",
  MINI_APARTMENT: "Tòa nhà nhiều tầng",
  DORM: "Dãy trọ một tầng",
  OTHER: "Tài sản cho thuê khác",
};

export function propertyTypeLabel(type: PropertyType): string {
  return PROPERTY_TYPE_LABELS[type];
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

export function rentalExperienceLabel(experience: RentalExperience): string {
  return experience === "WHOLE_HOUSE" ? "Cho thuê nguyên căn" : "Cho thuê theo phòng";
}
