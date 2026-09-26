/* eslint-disable */

export type RoomStatus = typeof RoomStatus[keyof typeof RoomStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const RoomStatus = {
  VACANT: 'VACANT',
  RESERVED: 'RESERVED',
  OCCUPIED: 'OCCUPIED',
  MAINTENANCE: 'MAINTENANCE',
} as const;
