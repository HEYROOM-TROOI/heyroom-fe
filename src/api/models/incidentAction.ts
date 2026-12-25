/* eslint-disable */

export type IncidentAction = typeof IncidentAction[keyof typeof IncidentAction];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentAction = {
  assign: 'assign',
  start: 'start',
  resolve: 'resolve',
  close: 'close',
  reopen: 'reopen',
  cancel: 'cancel',
} as const;
