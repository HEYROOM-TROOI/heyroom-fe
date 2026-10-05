/* eslint-disable */
import type { BillListResponseData } from './billListResponseData';
import type { Error } from './error';

export interface BillListResponse {
  success: boolean;
  /** @nullable */
  data?: BillListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
