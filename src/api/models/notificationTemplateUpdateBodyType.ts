/* eslint-disable */

export type NotificationTemplateUpdateBodyType = typeof NotificationTemplateUpdateBodyType[keyof typeof NotificationTemplateUpdateBodyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateUpdateBodyType = {
  MARKETING: 'MARKETING',
  BILLING: 'BILLING',
  SYSTEM_ALERT: 'SYSTEM_ALERT',
  TRANSACTIONAL: 'TRANSACTIONAL',
  REMINDER: 'REMINDER',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
} as const;
