/* eslint-disable */

export type SystemConfigConfigGroup = typeof SystemConfigConfigGroup[keyof typeof SystemConfigConfigGroup];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const SystemConfigConfigGroup = {
  BILLING: 'BILLING',
  GENERAL: 'GENERAL',
  INCIDENT: 'INCIDENT',
  PAYMENT: 'PAYMENT',
  BRAND: 'BRAND',
  SEO: 'SEO',
} as const;
