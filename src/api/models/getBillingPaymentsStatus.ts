/* eslint-disable */

export type GetBillingPaymentsStatus = typeof GetBillingPaymentsStatus[keyof typeof GetBillingPaymentsStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const GetBillingPaymentsStatus = {
  PENDING: 'PENDING',
  PARTIAL: 'PARTIAL',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;
