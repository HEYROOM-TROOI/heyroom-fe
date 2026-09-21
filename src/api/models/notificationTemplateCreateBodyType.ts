/* eslint-disable */

export type NotificationTemplateCreateBodyType = typeof NotificationTemplateCreateBodyType[keyof typeof NotificationTemplateCreateBodyType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateCreateBodyType = {
  MARKETING: 'MARKETING',
  BILLING: 'BILLING',
  SYSTEM_ALERT: 'SYSTEM_ALERT',
  TRANSACTIONAL: 'TRANSACTIONAL',
  REMINDER: 'REMINDER',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
} as const;
