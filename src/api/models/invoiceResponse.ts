/* eslint-disable */
import type { InternalRentalStatement } from './internalRentalStatement';
import type { Error } from './error';

export interface InvoiceResponse {
  success: boolean;
  data?: InternalRentalStatement;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
