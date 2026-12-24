/* eslint-disable */

export type IncidentPriority = typeof IncidentPriority[keyof typeof IncidentPriority];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;
