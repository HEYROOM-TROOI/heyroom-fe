/* eslint-disable */
import type { BillListData } from './billListData';
import type { Error } from './error';

export interface BillListResponse {
  success: boolean;
  data?: BillListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
