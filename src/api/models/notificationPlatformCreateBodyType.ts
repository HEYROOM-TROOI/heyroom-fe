/* eslint-disable */

export type NotificationPlatformCreateBodyType = typeof NotificationPlatformCreateBodyType[keyof typeof NotificationPlatformCreateBodyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationPlatformCreateBodyType = {
  system_alert: 'system_alert',
  security_alert: 'security_alert',
  billing: 'billing',
  payment: 'payment',
  contract: 'contract',
  incident: 'incident',
  announcement: 'announcement',
  reminder: 'reminder',
} as const;
