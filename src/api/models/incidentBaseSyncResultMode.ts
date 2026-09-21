/* eslint-disable */

export type IncidentBaseSyncResultMode = typeof IncidentBaseSyncResultMode[keyof typeof IncidentBaseSyncResultMode];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentBaseSyncResultMode = {
  initial: 'initial',
  incremental: 'incremental',
} as const;
