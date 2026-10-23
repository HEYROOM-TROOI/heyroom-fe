import type { PublicProperty } from "@/lib/api/public-marketplace";

export function publicListingRentRange(listing: PublicProperty) {
  const rents = listing.rooms.map((room) => room.monthly_rent);
  if (!rents.length && listing.monthly_rent != null) rents.push(listing.monthly_rent);
  if (!rents.length) return null;

  return {
    minimum: Math.min(...rents),
    maximum: Math.max(...rents),
  };
}

export function formatPublicListingRentRange(listing: PublicProperty): string {
  const range = publicListingRentRange(listing);
  if (!range) return "Liên hệ";

  const format = (value: number) => new Intl.NumberFormat("vi-VN").format(value);
  return range.minimum === range.maximum
    ? `${format(range.minimum)} ₫/tháng`
    : `${format(range.minimum)} – ${format(range.maximum)} ₫/tháng`;
}
