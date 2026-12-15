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
  /** Row count per severity for the same filters */
  by_severity?: Record<string, number>;
} | null;
