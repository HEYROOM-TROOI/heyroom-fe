/* eslint-disable */

export type NotificationCategory = typeof NotificationCategory[keyof typeof NotificationCategory];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const NotificationCategory = {
  rental: 'rental',
  contract: 'contract',
  billing: 'billing',
  meter: 'meter',
  checkout: 'checkout',
  incident: 'incident',
  account: 'account',
  platform: 'platform',
} as const;
