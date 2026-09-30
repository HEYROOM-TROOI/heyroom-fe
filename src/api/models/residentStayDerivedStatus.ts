/* eslint-disable */

export type ResidentStayDerivedStatus = typeof ResidentStayDerivedStatus[keyof typeof ResidentStayDerivedStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentStayDerivedStatus = {
  PLANNED: 'PLANNED',
  ACTIVE: 'ACTIVE',
  CHECKED_OUT: 'CHECKED_OUT',
} as const;
