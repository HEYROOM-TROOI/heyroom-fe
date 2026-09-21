/* eslint-disable */

export type AuditLogItemSeverity = typeof AuditLogItemSeverity[keyof typeof AuditLogItemSeverity];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const AuditLogItemSeverity = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
