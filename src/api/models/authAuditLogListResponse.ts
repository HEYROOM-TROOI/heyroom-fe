/* eslint-disable */
import type { AuthAuditLogListData } from './authAuditLogListData';
import type { Error } from './error';

export interface AuthAuditLogListResponse {
  success: boolean;
  data?: AuthAuditLogListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
