/* eslint-disable */

export type NotificationTemplateBodyStatus = typeof NotificationTemplateBodyStatus[keyof typeof NotificationTemplateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateBodyStatus = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;
