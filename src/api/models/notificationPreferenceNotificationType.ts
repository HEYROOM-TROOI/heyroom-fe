/* eslint-disable */

export type NotificationPreferenceNotificationType = typeof NotificationPreferenceNotificationType[keyof typeof NotificationPreferenceNotificationType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationPreferenceNotificationType = {
  system_alert: 'system_alert',
  security_alert: 'security_alert',
  billing: 'billing',
  payment: 'payment',
  contract: 'contract',
  incident: 'incident',
  announcement: 'announcement',
  reminder: 'reminder',
} as const;
