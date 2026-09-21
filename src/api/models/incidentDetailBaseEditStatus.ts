/* eslint-disable */

export type IncidentDetailBaseEditStatus = typeof IncidentDetailBaseEditStatus[keyof typeof IncidentDetailBaseEditStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentDetailBaseEditStatus = {
  not_requested: 'not_requested',
  pending: 'pending',
  processing: 'processing',
  synced: 'synced',
  failed: 'failed',
  unknown: 'unknown',
} as const;
