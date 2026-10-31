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

export function publicListingRentRange(listing: PublicProperty) {
  const rents = listing.rooms.map((room) => room.monthly_rent);
  if (!rents.length && listing.monthly_rent != null) rents.push(listing.monthly_rent);
  if (!rents.length) return null;

  return {
    minimum: Math.min(...rents),
    maximum: Math.max(...rents),
  };
}

export function formatPublicListingRentRange(
  listing: PublicProperty,
  locale: AppLocale = "vi",
): string {
  const range = publicListingRentRange(listing);
  if (!range) return LABELS[locale].contact;

  const format = (value: number) => new Intl.NumberFormat(localeTag(locale)).format(value);
  const perMonth = LABELS[locale].perMonth;
  return range.minimum === range.maximum
    ? `${format(range.minimum)} ${perMonth}`
    : `${format(range.minimum)} – ${format(range.maximum)} ${perMonth}`;
}
