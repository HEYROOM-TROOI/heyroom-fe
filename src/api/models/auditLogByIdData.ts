/* eslint-disable */
import type { AuditLogItem } from './auditLogItem';

/**
 * @nullable
 */
export type AuditLogByIdData = {
  count: number;
  rows: AuditLogItem[];
} | null;
