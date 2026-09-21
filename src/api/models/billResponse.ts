/* eslint-disable */
import type { BillDetail } from './billDetail';
import type { Error } from './error';

export interface BillResponse {
  success: boolean;
  data?: BillDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
