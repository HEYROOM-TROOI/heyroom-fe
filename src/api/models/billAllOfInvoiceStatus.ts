/* eslint-disable */

export type BillAllOfInvoiceStatus = typeof BillAllOfInvoiceStatus[keyof typeof BillAllOfInvoiceStatus];


// eslint-disable-next-line @typescript-eslint/no-redeclare
export const BillAllOfInvoiceStatus = {
  ISSUED: 'ISSUED',
  VOIDED: 'VOIDED',
} as const;
