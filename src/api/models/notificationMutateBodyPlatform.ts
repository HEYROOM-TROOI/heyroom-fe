/* eslint-disable */

/**
 * @nullable
 */
export type NotificationMutateBodyPlatform = typeof NotificationMutateBodyPlatform[keyof typeof NotificationMutateBodyPlatform] | null;


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationMutateBodyPlatform = {
  web: 'web',
  ios: 'ios',
  android: 'android',
  zalo_mini_app: 'zalo_mini_app',
} as const;
