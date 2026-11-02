/* eslint-disable */

export type NotificationTemplateBodyType = typeof NotificationTemplateBodyType[keyof typeof NotificationTemplateBodyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateBodyType = {
  system_alert: 'system_alert',
  security_alert: 'security_alert',
  billing: 'billing',
  payment: 'payment',
  contract: 'contract',
  incident: 'incident',
  announcement: 'announcement',
  reminder: 'reminder',
} as const;
