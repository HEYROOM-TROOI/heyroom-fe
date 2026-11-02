/* eslint-disable */

export type NotificationDevicePlatform = typeof NotificationDevicePlatform[keyof typeof NotificationDevicePlatform];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationDevicePlatform = {
  web: 'web',
  mobile: 'mobile',
} as const;
