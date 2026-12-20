/* eslint-disable */

export type NotificationLevel = typeof NotificationLevel[keyof typeof NotificationLevel];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationLevel = {
  action: 'action',
  info: 'info',
} as const;
