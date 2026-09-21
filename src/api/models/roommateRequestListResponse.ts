/* eslint-disable */
import type { RoommateRequestListData } from './roommateRequestListData';
import type { Error } from './error';

export interface RoommateRequestListResponse {
  success: boolean;
  data?: RoommateRequestListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
