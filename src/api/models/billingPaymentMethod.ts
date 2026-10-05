/* eslint-disable */

export type BillingPaymentMethod = typeof BillingPaymentMethod[keyof typeof BillingPaymentMethod];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillingPaymentMethod = {
  BANK_TRANSFER: 'BANK_TRANSFER',
  CASH: 'CASH',
  OTHER: 'OTHER',
} as const;
