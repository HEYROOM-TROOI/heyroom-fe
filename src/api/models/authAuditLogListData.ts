/* eslint-disable */
import type { AuthAuditLog } from './authAuditLog';

/**
 * @nullable
 */
export type AuthAuditLogListData = {
  count: number;
  rows: AuthAuditLog[];
  page: number;
  pageSize: number;
} | null;
