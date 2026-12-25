/* eslint-disable */

export type IncidentDetailAllOfEventsItemAction = typeof IncidentDetailAllOfEventsItemAction[keyof typeof IncidentDetailAllOfEventsItemAction];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentDetailAllOfEventsItemAction = {
  REPORTED: 'REPORTED',
  ASSIGNED: 'ASSIGNED',
  STARTED: 'STARTED',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  AUTO_CLOSED: 'AUTO_CLOSED',
  REOPENED: 'REOPENED',
  CANCELLED: 'CANCELLED',
  DECLINED: 'DECLINED',
} as const;
