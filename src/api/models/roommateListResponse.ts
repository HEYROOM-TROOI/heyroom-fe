/* eslint-disable */
import type { RoommateListData } from './roommateListData';
import type { Error } from './error';

export interface RoommateListResponse {
  success: boolean;
  data?: RoommateListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
