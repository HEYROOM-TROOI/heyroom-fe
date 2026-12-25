/* eslint-disable */

export type IncidentOrigin = typeof IncidentOrigin[keyof typeof IncidentOrigin];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const IncidentOrigin = {
  TENANT: 'TENANT',
  OWNER: 'OWNER',
} as const;
