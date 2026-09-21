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
 */

import type { ErrorResponse } from "@/api/models/errorResponse";
import type { Error } from "@/api/models/error";

/** The shape the axios interceptor rejects with */
export interface ApiErrorPayload {
  status?: number;
  message: string;
  data?: unknown;
}

/** Full structured error from the backend */
export interface ParsedApiError {
  /** Short, user-friendly message (from errors[].messages.vi) */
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

const VI_LOCALE = "vi";

export function parseApiError(payload: unknown): ParsedApiError {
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
      const viMessage = err.messages?.[VI_LOCALE];
      if (viMessage) {
        fieldErrors[err.field] = err.field ? `${err.field}: ${viMessage}` : viMessage;
      }
      if (err.code) {
        codes.push(err.code);
      }
    }

    return {
      message: Object.values(fieldErrors).join("; ") || "Có lỗi xảy ra",
      fieldErrors,
      codes,
      raw: errorResponse,
      status: error.status,
    };
  }

  // Fallback: plain string message from interceptor
  return {
    message: error.message || "Có lỗi xảy ra",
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
