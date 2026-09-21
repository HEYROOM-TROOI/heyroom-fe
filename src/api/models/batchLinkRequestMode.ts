/* eslint-disable */

export type BatchLinkRequestMode = typeof BatchLinkRequestMode[keyof typeof BatchLinkRequestMode];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BatchLinkRequestMode = {
  view: 'view',
  download: 'download',
} as const;
