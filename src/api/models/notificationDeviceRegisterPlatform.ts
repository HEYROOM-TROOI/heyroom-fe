/* eslint-disable */

export type NotificationDeviceRegisterPlatform = typeof NotificationDeviceRegisterPlatform[keyof typeof NotificationDeviceRegisterPlatform];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationDeviceRegisterPlatform = {
  web: 'web',
  ios: 'ios',
  android: 'android',
  zalo_mini_app: 'zalo_mini_app',
} as const;
