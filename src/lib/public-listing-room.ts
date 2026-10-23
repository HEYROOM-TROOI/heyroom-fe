import type { PublicPropertyRoom } from "@/lib/api/public-marketplace";

export function sortPublicListingRooms(
  rooms: readonly PublicPropertyRoom[],
): PublicPropertyRoom[] {
  return [...rooms].sort((left, right) => {
    const nameDifference = left.name.localeCompare(right.name, "vi", {
      numeric: true,
      sensitivity: "base",
    });

    return nameDifference || left.id.localeCompare(right.id);
  });
}
