/* eslint-disable */
import type { AuditLogItem } from './auditLogItem';

/**
 * @nullable
 */
export type AuditLogListData = {
  count: number;
  rows: AuditLogItem[];
  page: number;
  pageSize: number;
} | null;
