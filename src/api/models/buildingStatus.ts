/* eslint-disable */

export type BuildingStatus = typeof BuildingStatus[keyof typeof BuildingStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BuildingStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED',
} as const;
