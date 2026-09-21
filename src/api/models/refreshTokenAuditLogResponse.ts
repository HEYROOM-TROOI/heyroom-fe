/* eslint-disable */
import type { RefreshTokenAuditLogResponseData } from './refreshTokenAuditLogResponseData';
import type { Error } from './error';

export interface RefreshTokenAuditLogResponse {
  success: boolean;
  data?: RefreshTokenAuditLogResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
