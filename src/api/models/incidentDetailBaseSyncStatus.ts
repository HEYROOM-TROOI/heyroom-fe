/* eslint-disable */

export type IncidentDetailBaseSyncStatus = typeof IncidentDetailBaseSyncStatus[keyof typeof IncidentDetailBaseSyncStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentDetailBaseSyncStatus = {
  not_requested: 'not_requested',
  pending: 'pending',
  processing: 'processing',
  synced: 'synced',
  failed: 'failed',
  unknown: 'unknown',
} as const;
