import { defineRouting } from "next-intl/routing";

/**
 * Locale routing is the single source of truth for the web locale.
 * The URL prefix (`/vi/...`, `/en/...`) always carries the locale —
 * no browser-language detection and no account-level preference
 * (see FE-I18N-01 §4.2: URL là nguồn sự thật).
 */
export const routing = defineRouting({
  locales: ["vi", "en"],
  defaultLocale: "vi",
  localePrefix: "always",
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];

export const DEFAULT_LOCALE: AppLocale = routing.defaultLocale;

/** Runtime-safe locale check used by loaders, formatters and switchers. */
export function isAppLocale(value: unknown): value is AppLocale {
  return value === "vi" || value === "en";
}

/** BCP-47 tag used for Intl formatters per locale. */
export const LOCALE_TAGS: Record<AppLocale, string> = {
  vi: "vi-VN",
  en: "en-US",
};
