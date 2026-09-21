/* eslint-disable */
import type { AuditLogListData } from './auditLogListData';
import type { Error } from './error';

export interface AuditLogListResponse {
  success: boolean;
  data?: AuditLogListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
