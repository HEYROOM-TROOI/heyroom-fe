/* eslint-disable */

export type RoomUpdateBodyStatus = typeof RoomUpdateBodyStatus[keyof typeof RoomUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoomUpdateBodyStatus = {
  active: 'active',
  inactive: 'inactive',
} as const;
