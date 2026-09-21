/* eslint-disable */

export type NotificationTemplateStatus = typeof NotificationTemplateStatus[keyof typeof NotificationTemplateStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  DRAFT: 'DRAFT',
} as const;
