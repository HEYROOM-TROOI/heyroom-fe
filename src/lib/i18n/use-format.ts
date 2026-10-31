"use client";

import { useLocale } from "next-intl";
import {
  formatBytes,
  formatDateTime,
  formatDate,
  formatNumberLocale,
  formatVND,
} from "@/lib/i18n/format";
import type { AppLocale } from "@/i18n/routing";

/**
 * Client-side locale-aware formatters bound to the current route locale.
 * Usage:
 *   const fmt = useFormat();
 *   fmt.date(contract.signed_at) // keeps calendar date, locale pattern
 *   fmt.vnd(bill.total)          // VND always, locale grouping
 */
export function useFormat() {
  const locale = useLocale() as AppLocale;

  return {
    date: (value: Parameters<typeof formatDate>[0]) => formatDate(value, locale),
    dateTime: (value: Parameters<typeof formatDateTime>[0]) => formatDateTime(value, locale),
    vnd: (value: Parameters<typeof formatVND>[0]) => formatVND(value, locale),
    number: (value: Parameters<typeof formatNumberLocale>[0]) =>
      formatNumberLocale(value, locale),
    bytes: (value: Parameters<typeof formatBytes>[0]) => formatBytes(value, locale),
  };
}
