/* eslint-disable */
import type { BedListResponseData } from './bedListResponseData';
import type { Error } from './error';

export interface BedListResponse {
  success: boolean;
  /** @nullable */
  data?: BedListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
