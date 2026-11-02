/* eslint-disable */

export type GetPlatformNotificationHistoryStatus = typeof GetPlatformNotificationHistoryStatus[keyof typeof GetPlatformNotificationHistoryStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetPlatformNotificationHistoryStatus = {
  queued: 'queued',
  sent: 'sent',
  cancelled: 'cancelled',
  failed: 'failed',
} as const;
