import { toast as sonnerToast } from "sonner";
import type { ApiErrorPayload } from "./api-error";
import { parseApiError, formatErrorForToast } from "./api-error";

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
   * Automatically extracts field-level messages (errors[].messages.vi) and shows
   * them in the toast. Falls back gracefully to the top-level error message.
   */
  apiError: (error: unknown, fallbackMessage?: string) => {
    const payload = error as ApiErrorPayload;
    const parsed = parseApiError(payload);
    const message = formatErrorForToast(parsed);
    sonnerToast.error(message || fallbackMessage || "Có lỗi xảy ra");
  },
};
