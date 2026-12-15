import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format số tiền VND — locale-aware tag, currency luôn là VND (FE-I18N-01 §4.7). */
export function formatCurrency(amount: number, currency = "VND", localeTag = "vi-VN"): string {
  return new Intl.NumberFormat(localeTag, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format số ngắn gọn (1.2k, 3.4M) */
export function formatNumber(value: number, localeTag = "vi-VN"): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString(localeTag);
}

/** Format ngày dd/MM/yyyy */
export function formatDate(
  value: string | Date | null | undefined,
  localeTag = "vi-VN",
): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(localeTag, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** Format ngày + giờ dd/MM/yyyy HH:mm */
export function formatDateTime(
  value: string | Date | null | undefined,
  localeTag = "vi-VN",
): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleString(localeTag, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Lấy chữ cái đầu của tên (max 2 ký tự) */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Vietnamese order "Họ Tên" (last_name = họ, first_name = tên), same as the BE contract/rental documents. */
export function personName(
  person?: { first_name?: string | null; last_name?: string | null } | null,
): string {
  return [person?.last_name, person?.first_name].filter(Boolean).join(" ").trim();
}
