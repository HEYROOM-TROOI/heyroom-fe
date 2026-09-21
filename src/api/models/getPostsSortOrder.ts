/* eslint-disable */

export type GetPostsSortOrder = typeof GetPostsSortOrder[keyof typeof GetPostsSortOrder];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetPostsSortOrder = {
  asc: 'asc',
  desc: 'desc',
} as const;
