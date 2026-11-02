/* eslint-disable */

export type NotificationCampaignStatus = typeof NotificationCampaignStatus[keyof typeof NotificationCampaignStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationCampaignStatus = {
  queued: 'queued',
  processing: 'processing',
  sent: 'sent',
  delivered: 'delivered',
  failed: 'failed',
  cancelled: 'cancelled',
  expired: 'expired',
} as const;
