"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { setToastLocale, type ToastLocale } from "@/lib/utils/toast";

/**
 * Bridges the active URL locale into non-React modules (toast error parser).
 * Mounted once inside the [locale] layout; re-syncs on locale switches.
 */
export function ToastLocaleSync() {
  const locale = useLocale() as ToastLocale;

  useEffect(() => {
    setToastLocale(locale);
  }, [locale]);

  return null;
}
