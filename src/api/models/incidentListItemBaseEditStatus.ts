/* eslint-disable */

export type IncidentListItemBaseEditStatus = typeof IncidentListItemBaseEditStatus[keyof typeof IncidentListItemBaseEditStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentListItemBaseEditStatus = {
  not_requested: 'not_requested',
  pending: 'pending',
  processing: 'processing',
  synced: 'synced',
  failed: 'failed',
  unknown: 'unknown',
} as const;
