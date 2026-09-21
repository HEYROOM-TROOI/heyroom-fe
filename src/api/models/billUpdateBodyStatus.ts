/* eslint-disable */

export type BillUpdateBodyStatus = typeof BillUpdateBodyStatus[keyof typeof BillUpdateBodyStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillUpdateBodyStatus = {
  draft: 'draft',
  paid: 'paid',
  pending: 'pending',
  overdue: 'overdue',
} as const;
