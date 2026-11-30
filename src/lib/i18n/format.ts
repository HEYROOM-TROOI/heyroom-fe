/**
 * Locale-aware formatting helpers (FE-I18N-01 §4.7, §5.2).
 *
 * Business rules preserved across locales:
 * - Currency is always VND.
 * - Business timezone is Asia/Ho_Chi_Minh for datetimes.
 * - Date-only values keep their calendar date in every locale — date-only
 *   strings are parsed as UTC calendar dates and rendered with timeZone "UTC"
 *   so a runtime timezone can never shift the day.
 */
import { LOCALE_TAGS, type AppLocale } from "@/i18n/routing";

export const BUSINESS_TIMEZONE = "Asia/Ho_Chi_Minh";

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse `yyyy-mm-dd` as a calendar date immune to runtime timezone shifts. */
export function parseDateOnly(value: string): Date | null {
  if (!DATE_ONLY_RE.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Pick the right Date for a value: date-only strings stay calendar-exact. */
function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "string" && DATE_ONLY_RE.test(value.trim())) {
    return parseDateOnly(value.trim());
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function tag(locale: AppLocale): string {
  return LOCALE_TAGS[locale];
}

/** `yyyy-mm-dd` on the Vietnam civil clock (en-CA emits ISO order). */
export function vietnamDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

/** Shift a `yyyy-mm-dd` date-only value by whole days, staying calendar-exact. */
export function addDaysToDateOnly(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function formatDate(
  value: string | number | Date | null | undefined,
  locale: AppLocale,
): string {
  const date = toDate(value);
  if (!date) return "-";
  const isDateOnly = typeof value === "string" && DATE_ONLY_RE.test(value.trim());
  return new Intl.DateTimeFormat(tag(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(isDateOnly ? { timeZone: "UTC" } : { timeZone: BUSINESS_TIMEZONE }),
  }).format(date);
}

export function formatDateTime(
  value: string | Date | null | undefined,
  locale: AppLocale,
): string {
  const date = toDate(value);
  if (!date) return "-";
  return new Intl.DateTimeFormat(tag(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: BUSINESS_TIMEZONE,
  }).format(date);
}

export function formatVND(
  value: number | string | null | undefined,
  locale: AppLocale,
): string {
  const amount = typeof value === "string" ? Number(value) : (value ?? 0);
  if (Number.isNaN(amount)) return "-";
  return new Intl.NumberFormat(tag(locale), {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumberLocale(
  value: number | string | null | undefined,
  locale: AppLocale,
): string {
  const amount = typeof value === "string" ? Number(value) : (value ?? 0);
  if (Number.isNaN(amount)) return "-";
  return new Intl.NumberFormat(tag(locale)).format(amount);
}

/** Human size in B/KB/MB/GB with locale grouping. */
export function formatBytes(value: number | null | undefined, locale: AppLocale): string {
  if (value == null || Number.isNaN(value)) return "-";
  if (value < 1024) return `${formatNumberLocale(value, locale)} B`;
  if (value < 1024 * 1024) return `${formatNumberLocale(value / 1024, locale)} KB`;
  if (value < 1024 * 1024 * 1024) {
    return `${formatNumberLocale(value / 1024 / 1024, locale)} MB`;
  }
  return `${formatNumberLocale(value / 1024 / 1024 / 1024, locale)} GB`;
}

/** Raw Intl locale tag for ad-hoc Intl usage inside a component. */
export function localeTag(locale: AppLocale): string {
  return LOCALE_TAGS[locale];
}
