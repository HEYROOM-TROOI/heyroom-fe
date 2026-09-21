/* eslint-disable */

export type RoommateRequestCheckInBodyStayType = typeof RoommateRequestCheckInBodyStayType[keyof typeof RoommateRequestCheckInBodyStayType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoommateRequestCheckInBodyStayType = {
  permanent: 'permanent',
  temporary: 'temporary',
  maintenance: 'maintenance',
  quarantine: 'quarantine',
  guest: 'guest',
} as const;
