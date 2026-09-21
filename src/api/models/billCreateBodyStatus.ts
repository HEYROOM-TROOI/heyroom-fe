/* eslint-disable */

export type BillCreateBodyStatus = typeof BillCreateBodyStatus[keyof typeof BillCreateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillCreateBodyStatus = {
  draft: 'draft',
  paid: 'paid',
  pending: 'pending',
  overdue: 'overdue',
} as const;
