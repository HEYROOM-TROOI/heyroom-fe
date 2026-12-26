import type { AppLocale } from "@/i18n/routing";
import { localeTag } from "@/lib/i18n/format";
import type { PublicProperty } from "@/lib/api/public-marketplace";

/**
 * Locale-aware label lookups (FE-I18N-01). The `vi` wording is the source of
 * truth; callers pass the current locale (default `vi` keeps the historical
 * one-argument callsites rendering Vietnamese).
 */
const LABELS: Record<AppLocale, { contact: string; perMonth: string }> = {
  vi: { contact: "Liên hệ", perMonth: "₫/tháng" },
  en: { contact: "Contact", perMonth: "₫/month" },
};

type RentSource = Pick<PublicProperty, "monthly_rent"> & {
  rooms: { monthly_rent: number }[];
};

export function publicListingRentRange(listing: RentSource) {
  const rents = listing.rooms.map((room) => room.monthly_rent);
  if (!rents.length && listing.monthly_rent != null) rents.push(listing.monthly_rent);
  if (!rents.length) return null;

  return {
    minimum: Math.min(...rents),
    maximum: Math.max(...rents),
  };
}

export function formatPublicListingRentParts(listing: RentSource, locale: AppLocale = "vi") {
  const range = publicListingRentRange(listing);
  if (!range) return { amount: LABELS[locale].contact, unit: null };

  const format = new Intl.NumberFormat(localeTag(locale)).format;
  const amount =
    range.minimum === range.maximum
      ? format(range.minimum)
      : `${format(range.minimum)} – ${format(range.maximum)}`;
  return { amount, unit: LABELS[locale].perMonth };
}

export function formatPublicListingRentRange(
  listing: PublicProperty,
  locale: AppLocale = "vi",
): string {
  const { amount, unit } = formatPublicListingRentParts(listing, locale);
  return unit ? `${amount} ${unit}` : amount;
}
