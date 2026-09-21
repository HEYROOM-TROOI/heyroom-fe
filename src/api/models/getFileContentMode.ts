/* eslint-disable */

export type GetFileContentMode = typeof GetFileContentMode[keyof typeof GetFileContentMode];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetFileContentMode = {
  view: 'view',
  download: 'download',
} as const;
