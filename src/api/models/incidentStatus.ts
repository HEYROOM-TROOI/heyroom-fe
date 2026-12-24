/* eslint-disable */

export type IncidentStatus = typeof IncidentStatus[keyof typeof IncidentStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentStatus = {
  REPORTED: 'REPORTED',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
} as const;
