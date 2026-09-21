/* eslint-disable */
import type { BedListData } from './bedListData';
import type { Error } from './error';

export interface BedListResponse {
  success: boolean;
  data?: BedListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
