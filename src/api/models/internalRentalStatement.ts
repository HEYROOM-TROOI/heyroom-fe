/* eslint-disable */
import type { InternalRentalStatementDocumentType } from './internalRentalStatementDocumentType';
import type { InternalRentalStatementStatus } from './internalRentalStatementStatus';

/**
 * @nullable
 */
export type InternalRentalStatement = {
  id: string;
  bill_id: string;
  invoice_number: string;
  document_type: InternalRentalStatementDocumentType;
  status: InternalRentalStatementStatus;
  issued_at: string;
  /** @nullable */
  voided_at: string | null;
  /** @nullable */
  void_reason?: string | null;
} | null;
