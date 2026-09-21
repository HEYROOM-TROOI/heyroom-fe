/* eslint-disable */
import type { AuthAuditLogResponseData } from './authAuditLogResponseData';
import type { Error } from './error';

export interface AuthAuditLogResponse {
  success: boolean;
  data?: AuthAuditLogResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
