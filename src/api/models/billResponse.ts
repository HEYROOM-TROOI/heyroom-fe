/* eslint-disable */
import type { Bill } from './bill';
import type { Error } from './error';

export interface BillResponse {
  success: boolean;
  data?: Bill;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
