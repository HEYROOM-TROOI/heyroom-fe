/* eslint-disable */

export type BillStatus = typeof BillStatus[keyof typeof BillStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillStatus = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  OVERDUE: 'OVERDUE',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
} as const;
