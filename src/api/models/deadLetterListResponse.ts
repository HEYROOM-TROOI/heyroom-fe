/* eslint-disable */
import type { DeadLetterListData } from './deadLetterListData';
import type { Error } from './error';

export interface DeadLetterListResponse {
  success: boolean;
  data?: DeadLetterListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
