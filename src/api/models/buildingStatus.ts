/* eslint-disable */

export type BuildingStatus = typeof BuildingStatus[keyof typeof BuildingStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BuildingStatus = {
  active: 'active',
  inactive: 'inactive',
} as const;
