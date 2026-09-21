/* eslint-disable */

export type NotificationTemplateUpdateBodyChannel = typeof NotificationTemplateUpdateBodyChannel[keyof typeof NotificationTemplateUpdateBodyChannel];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationTemplateUpdateBodyChannel = {
  SMS: 'SMS',
  EMAIL: 'EMAIL',
  ZALO_ZNS: 'ZALO_ZNS',
  ZALO_OA: 'ZALO_OA',
  APP_PUSH: 'APP_PUSH',
  IN_APP: 'IN_APP',
  WEB_PUSH: 'WEB_PUSH',
} as const;
