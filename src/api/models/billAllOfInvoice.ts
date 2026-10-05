/* eslint-disable */
import type { BillAllOfInvoiceStatus } from './billAllOfInvoiceStatus';
import type { BillAllOfInvoiceDocumentType } from './billAllOfInvoiceDocumentType';

/**
 * @nullable
 */
export type BillAllOfInvoice = {
  id: string;
  invoice_number: string;
  status: BillAllOfInvoiceStatus;
  document_type: BillAllOfInvoiceDocumentType;
  issued_at: string;
  /** @nullable */
  voided_at: string | null;
} | null;
