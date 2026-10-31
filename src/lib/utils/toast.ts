import { toast as sonnerToast } from "sonner";
import type { ApiErrorPayload } from "./api-error";
import { parseApiError, formatErrorForToast } from "./api-error";

/**
 * Toast locale is synced from the active URL locale by `ToastLocaleSync`
 * (mounted once inside the [locale] layout), so every `toast.apiError`
 * callsite displays backend `messages.{vi,en}` in the page language without
 * threading a locale parameter through ~95 callsites (FE-I18N-01 §4.5).
 */
export type ToastLocale = "vi" | "en";

let currentLocale: ToastLocale = "vi";

export function setToastLocale(locale: ToastLocale): void {
  currentLocale = locale;
}

const GENERIC_FALLBACK: Record<ToastLocale, string> = {
  vi: "Có lỗi xảy ra. Vui lòng thử lại sau.",
  en: "Something went wrong. Please try again later.",
};

export const toast = {
  success: (message: string) => sonnerToast.success(message),
  error: (message: string) => sonnerToast.error(message),
  info: (message: string) => sonnerToast.info(message),
  warning: (message: string) => sonnerToast.warning(message),
  loading: (message: string) => sonnerToast.loading(message),
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),

  /**
   * Parse and display API errors from the backend error response format:
   * {
   *   "success": false,
   *   "errors": [{ "field": "...", "code": "...", "messages": { "vi": "...", "en": "..." } }]
   * }
   *
   * Automatically extracts field-level messages (errors[].messages[locale])
   * and shows them in the toast, falling back vi→en / en→vi then to the
   * localized generic message. Never renders an empty toast.
   */
  apiError: (error: unknown, fallbackMessage?: string) => {
    const payload = error as ApiErrorPayload;
    const parsed = parseApiError(payload, currentLocale);
    const message = formatErrorForToast(parsed);
    sonnerToast.error(message || fallbackMessage || GENERIC_FALLBACK[currentLocale]);
  },
};
