/* eslint-disable */

export type ResidentAccessStatus = typeof ResidentAccessStatus[keyof typeof ResidentAccessStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentAccessStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  ENDED: 'ENDED',
} as const;
