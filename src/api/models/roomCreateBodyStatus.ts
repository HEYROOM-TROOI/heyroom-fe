/* eslint-disable */

export type RoomCreateBodyStatus = typeof RoomCreateBodyStatus[keyof typeof RoomCreateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoomCreateBodyStatus = {
  active: 'active',
  inactive: 'inactive',
} as const;
