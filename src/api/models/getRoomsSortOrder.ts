/* eslint-disable */

export type GetRoomsSortOrder = typeof GetRoomsSortOrder[keyof typeof GetRoomsSortOrder];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetRoomsSortOrder = {
  asc: 'asc',
  desc: 'desc',
} as const;
