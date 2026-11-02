/* eslint-disable */

export type NotificationCampaignAudienceType = typeof NotificationCampaignAudienceType[keyof typeof NotificationCampaignAudienceType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationCampaignAudienceType = {
  all: 'all',
  building: 'building',
  room: 'room',
  individual: 'individual',
  platform_roles: 'platform_roles',
} as const;
