/* eslint-disable */
import type { RefreshTokenAuditLogListData } from './refreshTokenAuditLogListData';
import type { Error } from './error';

export interface RefreshTokenAuditLogListResponse {
  success: boolean;
  data?: RefreshTokenAuditLogListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
