import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";
import { vi } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | null | undefined, pattern = "dd/MM/yyyy") {
  if (!date) return "-";

  try {
    const d = typeof date === "string" ? parseISO(date) : date;

    // Check if date is valid
    if (isNaN(d.getTime())) {
      return "-";
    }

    return format(d, pattern, { locale: vi });
  } catch (error) {
    console.error("Error formatting date:", error);
    return "-";
  }
}

export function formatDateTime(date: string | Date | null | undefined) {
  return formatDate(date, "dd/MM/yyyy HH:mm");
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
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
