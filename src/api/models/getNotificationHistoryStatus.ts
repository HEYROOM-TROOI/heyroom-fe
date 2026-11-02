/* eslint-disable */

export type GetNotificationHistoryStatus = typeof GetNotificationHistoryStatus[keyof typeof GetNotificationHistoryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetNotificationHistoryStatus = {
  queued: 'queued',
  sent: 'sent',
  cancelled: 'cancelled',
  failed: 'failed',
} as const;
