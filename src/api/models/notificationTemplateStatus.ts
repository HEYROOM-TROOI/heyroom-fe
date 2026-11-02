/* eslint-disable */

export type NotificationTemplateStatus = typeof NotificationTemplateStatus[keyof typeof NotificationTemplateStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateStatus = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;
