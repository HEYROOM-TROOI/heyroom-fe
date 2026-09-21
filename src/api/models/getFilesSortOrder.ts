/* eslint-disable */

export type GetFilesSortOrder = typeof GetFilesSortOrder[keyof typeof GetFilesSortOrder];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetFilesSortOrder = {
  asc: 'asc',
  desc: 'desc',
} as const;
