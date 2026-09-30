/* eslint-disable */

export type ResidentStayType = typeof ResidentStayType[keyof typeof ResidentStayType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const ResidentStayType = {
  PERMANENT: 'PERMANENT',
  TEMPORARY: 'TEMPORARY',
  GUEST: 'GUEST',
  MAINTENANCE: 'MAINTENANCE',
} as const;
