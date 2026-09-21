/* eslint-disable */

export type PolicyTargetEntryTargetType = typeof PolicyTargetEntryTargetType[keyof typeof PolicyTargetEntryTargetType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const PolicyTargetEntryTargetType = {
  ALL: 'ALL',
  BUILDING: 'BUILDING',
  APARTMENT: 'APARTMENT',
  ROOM: 'ROOM',
  RESIDENT: 'RESIDENT',
} as const;
