/* eslint-disable */

export type IncidentDetailSource = typeof IncidentDetailSource[keyof typeof IncidentDetailSource];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentDetailSource = {
  backend: 'backend',
  base: 'base',
} as const;
