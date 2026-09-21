/* eslint-disable */

export type IncidentListItemBaseSyncStatus = typeof IncidentListItemBaseSyncStatus[keyof typeof IncidentListItemBaseSyncStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentListItemBaseSyncStatus = {
  not_requested: 'not_requested',
  pending: 'pending',
  processing: 'processing',
  synced: 'synced',
  failed: 'failed',
  unknown: 'unknown',
} as const;
