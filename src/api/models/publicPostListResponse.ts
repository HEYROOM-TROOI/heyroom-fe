/* eslint-disable */
import type { PublicPostListResponseData } from './publicPostListResponseData';
import type { Error } from './error';

export interface PublicPostListResponse {
  success: boolean;
  /** @nullable */
  data?: PublicPostListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
