/**
 * Standardized API error parser.
 * Parses backend error responses in the format:
 * {
 *   "success": false,
 *   "trace_id": "...",
 *   "timestamp": "...",
 *   "errors": [
 *     { "field": "email", "code": "DUPLICATE", "messages": { "vi": "...", "en": "..." }, "severity": "low" }
 *   ]
 * }
 *
 * FE-I18N-01 §4.5: the backend keeps returning bilingual `messages: {vi, en}`
 * payloads. The FE selects the displayed language by the current URL locale
 * with the fallback chain: vi → en → localized generic (mirrored for en).
 */

import type { ErrorResponse } from "@/api/models/errorResponse";
import type { Error } from "@/api/models/error";

/** Locale type mirrored from i18n routing to avoid a circular import. */
type Locale = "vi" | "en";

/** The shape the axios interceptor rejects with */
export interface ApiErrorPayload {
  status?: number;
  message: string;
  data?: unknown;
}

/** Structured error parsed from the backend payload. */
export interface ParsedApiError {
  /** Short, user-friendly message in the requested locale (fallback chain applied). */
  message: string;
  /** All validation errors keyed by field name */
  fieldErrors: Record<string, string>;
  /** All error codes (e.g. "DUPLICATE", "REQUIRED") */
  codes: string[];
  /** Raw backend response */
  raw: ErrorResponse | null;
  /** HTTP status code */
  status?: number;
}

/** Localized generic fallbacks — used when the payload has no message at all. */
const GENERIC_MESSAGES: Record<Locale, string> = {
  vi: "Có lỗi xảy ra. Vui lòng thử lại sau.",
  en: "Something went wrong. Please try again later.",
};

/** Pick `locale` first, then the other language — never an empty toast. */
function pickMessage(
  messages: Record<string, string> | undefined,
  locale: Locale,
): string | null {
  if (!messages) return null;
  return messages[locale] ?? messages[locale === "vi" ? "en" : "vi"] ?? null;
}

export function parseApiError(payload: unknown, locale: Locale = "vi"): ParsedApiError {
  const error = payload as ApiErrorPayload;
  const errorResponse = error.data as ErrorResponse | undefined;
  if (
    errorResponse &&
    Array.isArray(errorResponse.errors) &&
    errorResponse.errors.length > 0
  ) {
    const errors: Error[] = errorResponse.errors;

    const fieldErrors: Record<string, string> = {};
    const codes: string[] = [];

    for (const err of errors) {
      const message = pickMessage(err.messages, locale);
      if (message) {
        fieldErrors[err.field] = err.field ? `${err.field}: ${message}` : message;
      }
      if (err.code) {
        codes.push(err.code);
      }
    }

    return {
      message: Object.values(fieldErrors).join("; ") || GENERIC_MESSAGES[locale],
      fieldErrors,
      codes,
      raw: errorResponse,
      status: error.status,
    };
  }

  // Fallback: plain string message from the interceptor
  return {
    message: error.message || GENERIC_MESSAGES[locale],
    fieldErrors: {},
    codes: [],
    raw: null,
    status: error.status,
  };
}

export function formatErrorForToast(error: ParsedApiError): string {
  const { fieldErrors, message } = error;

  if (Object.keys(fieldErrors).length > 0) {
    return Object.values(fieldErrors).join("\n");
  }

  return message;
}
