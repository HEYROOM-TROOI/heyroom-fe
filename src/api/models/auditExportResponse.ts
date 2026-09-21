/* eslint-disable */
import type { AuditExportResponseData } from './auditExportResponseData';
import type { Error } from './error';

export interface AuditExportResponse {
  success: boolean;
  /** @nullable */
  data?: AuditExportResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
