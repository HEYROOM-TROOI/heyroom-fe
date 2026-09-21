/* eslint-disable */
import type { AuditLogByIdData } from './auditLogByIdData';
import type { Error } from './error';

export interface AuditLogByIdResponse {
  success: boolean;
  data?: AuditLogByIdData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
