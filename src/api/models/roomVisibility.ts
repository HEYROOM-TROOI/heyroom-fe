/* eslint-disable */

export type RoomVisibility = typeof RoomVisibility[keyof typeof RoomVisibility];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoomVisibility = {
  PRIVATE: 'PRIVATE',
  PUBLIC: 'PUBLIC',
} as const;
