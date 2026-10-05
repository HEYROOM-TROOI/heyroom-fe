/* eslint-disable */

export type BillingPaymentListItemStatus = typeof BillingPaymentListItemStatus[keyof typeof BillingPaymentListItemStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillingPaymentListItemStatus = {
  PENDING: 'PENDING',
  PARTIAL: 'PARTIAL',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;
