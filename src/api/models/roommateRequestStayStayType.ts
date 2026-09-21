/* eslint-disable */

export type RoommateRequestStayStayType = typeof RoommateRequestStayStayType[keyof typeof RoommateRequestStayStayType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoommateRequestStayStayType = {
  permanent: 'permanent',
  temporary: 'temporary',
  maintenance: 'maintenance',
  quarantine: 'quarantine',
  guest: 'guest',
} as const;
