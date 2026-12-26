import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing, type AppLocale } from "./routing";

/**
 * Message catalogs are imported statically — a missing or renamed catalog
 * file fails the build instead of silently rendering fallback copy
 * (FE-I18N-01 §2.1: không nạp message bỏ qua file thiếu).
 *
 * Key parity between `vi` and `en` is enforced separately by
 * `pnpm i18n:check` (scripts/check-i18n-parity.mjs).
 */
const catalogs = {
  common: {
    vi: () => import("./messages/common-vi.json"),
    en: () => import("./messages/common-en.json"),
  },
  navigation: {
    vi: () => import("./messages/navigation-vi.json"),
    en: () => import("./messages/navigation-en.json"),
  },
  auth: {
    vi: () => import("./messages/auth-vi.json"),
    en: () => import("./messages/auth-en.json"),
  },
  public: {
    vi: () => import("./messages/public-vi.json"),
    en: () => import("./messages/public-en.json"),
  },
  account: {
    vi: () => import("./messages/account-vi.json"),
    en: () => import("./messages/account-en.json"),
  },
  assistant: {
    vi: () => import("./messages/assistant-vi.json"),
    en: () => import("./messages/assistant-en.json"),
  },
  messaging: {
    vi: () => import("./messages/messaging-vi.json"),
    en: () => import("./messages/messaging-en.json"),
  },
  moderation: {
    vi: () => import("./messages/moderation-vi.json"),
    en: () => import("./messages/moderation-en.json"),
  },
  reviews: {
    vi: () => import("./messages/reviews-vi.json"),
    en: () => import("./messages/reviews-en.json"),
  },
  amenities: {
    vi: () => import("./messages/amenities-vi.json"),
    en: () => import("./messages/amenities-en.json"),
  },
  dashboard: {
    vi: () => import("./messages/dashboard-vi.json"),
    en: () => import("./messages/dashboard-en.json"),
  },
  properties: {
    vi: () => import("./messages/properties-vi.json"),
    en: () => import("./messages/properties-en.json"),
  },
  rooms: {
    vi: () => import("./messages/rooms-vi.json"),
    en: () => import("./messages/rooms-en.json"),
  },
  tenants: {
    vi: () => import("./messages/tenants-vi.json"),
    en: () => import("./messages/tenants-en.json"),
  },
  contracts: {
    vi: () => import("./messages/contracts-vi.json"),
    en: () => import("./messages/contracts-en.json"),
  },
  billing: {
    vi: () => import("./messages/billing-vi.json"),
    en: () => import("./messages/billing-en.json"),
  },
  promotions: {
    vi: () => import("./messages/promotions-vi.json"),
    en: () => import("./messages/promotions-en.json"),
  },
  notifications: {
    vi: () => import("./messages/notifications-vi.json"),
    en: () => import("./messages/notifications-en.json"),
  },
  operations: {
    vi: () => import("./messages/operations-vi.json"),
    en: () => import("./messages/operations-en.json"),
  },
  content: {
    vi: () => import("./messages/content-vi.json"),
    en: () => import("./messages/content-en.json"),
  },
  pwa: {
    vi: () => import("./messages/pwa-vi.json"),
    en: () => import("./messages/pwa-en.json"),
  },
  errors: {
    vi: () => import("./messages/errors-vi.json"),
    en: () => import("./messages/errors-en.json"),
  },
  validation: {
    vi: () => import("./messages/validation-vi.json"),
    en: () => import("./messages/validation-en.json"),
  },
} as const;

export type MessagesNamespace = keyof typeof catalogs;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: AppLocale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const messages: Record<string, Record<string, unknown>> = {};
  for (const [namespace, perLocale] of Object.entries(catalogs)) {
    messages[namespace] = (await perLocale[locale]()).default;
  }

  return { locale, messages };
});
