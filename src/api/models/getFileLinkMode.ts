/* eslint-disable */

export type GetFileLinkMode = typeof GetFileLinkMode[keyof typeof GetFileLinkMode];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetFileLinkMode = {
  view: 'view',
  download: 'download',
} as const;
