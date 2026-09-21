/* eslint-disable */
import type { RefreshTokenAuditLog } from './refreshTokenAuditLog';

/**
 * @nullable
 */
export type RefreshTokenAuditLogListData = {
  count: number;
  rows: RefreshTokenAuditLog[];
  page: number;
  pageSize: number;
} | null;
