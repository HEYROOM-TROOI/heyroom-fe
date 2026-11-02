/* eslint-disable */

export type NotificationAudienceType = typeof NotificationAudienceType[keyof typeof NotificationAudienceType];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationAudienceType = {
  all: 'all',
  building: 'building',
  room: 'room',
  individual: 'individual',
} as const;
