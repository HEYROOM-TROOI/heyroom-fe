import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import { LOCALE_TAGS, type AppLocale } from "@/i18n/routing";

const DATE_FNS_LOCALES = { vi, en: enUS } as const;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(
  date: string | Date | null | undefined,
  pattern = "dd/MM/yyyy",
  locale: AppLocale = "vi",
) {
  if (!date) return "-";

  try {
    const d = typeof date === "string" ? parseISO(date) : date;

    // Check if date is valid
    if (isNaN(d.getTime())) {
      return "-";
    }

    return format(d, pattern, { locale: DATE_FNS_LOCALES[locale] });
  } catch (error) {
    console.error("Error formatting date:", error);
    return "-";
  }
}

export function formatDateTime(
  date: string | Date | null | undefined,
  locale: AppLocale = "vi",
) {
  return formatDate(date, "dd/MM/yyyy HH:mm", locale);
}

export function formatCurrency(amount: number, locale: AppLocale = "vi") {
  return new Intl.NumberFormat(LOCALE_TAGS[locale], {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function formatNumber(value: number, locale: AppLocale = "vi") {
  return new Intl.NumberFormat(LOCALE_TAGS[locale]).format(value);
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function buildQueryString(params: Record<string, unknown>) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });
  return query.toString();
}
