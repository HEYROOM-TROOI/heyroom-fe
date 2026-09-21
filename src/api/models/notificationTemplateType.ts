/* eslint-disable */

export type NotificationTemplateType = typeof NotificationTemplateType[keyof typeof NotificationTemplateType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateType = {
  MARKETING: 'MARKETING',
  BILLING: 'BILLING',
  SYSTEM_ALERT: 'SYSTEM_ALERT',
  TRANSACTIONAL: 'TRANSACTIONAL',
  REMINDER: 'REMINDER',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
} as const;
