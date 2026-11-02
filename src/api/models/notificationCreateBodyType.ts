/* eslint-disable */

export type NotificationCreateBodyType = typeof NotificationCreateBodyType[keyof typeof NotificationCreateBodyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationCreateBodyType = {
  system_alert: 'system_alert',
  security_alert: 'security_alert',
  billing: 'billing',
  payment: 'payment',
  contract: 'contract',
  incident: 'incident',
  announcement: 'announcement',
  reminder: 'reminder',
} as const;
