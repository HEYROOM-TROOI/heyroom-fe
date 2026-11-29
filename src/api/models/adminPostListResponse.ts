/* eslint-disable */
import type { AdminPostListResponseData } from './adminPostListResponseData';
import type { Error } from './error';

export interface AdminPostListResponse {
  success: boolean;
  /** @nullable */
  data?: AdminPostListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
