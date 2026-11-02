/* eslint-disable */

export type NotificationPreferencesUpdateBodyItemsItemNotificationType = typeof NotificationPreferencesUpdateBodyItemsItemNotificationType[keyof typeof NotificationPreferencesUpdateBodyItemsItemNotificationType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationPreferencesUpdateBodyItemsItemNotificationType = {
  system_alert: 'system_alert',
  security_alert: 'security_alert',
  billing: 'billing',
  payment: 'payment',
  contract: 'contract',
  incident: 'incident',
  announcement: 'announcement',
  reminder: 'reminder',
} as const;
