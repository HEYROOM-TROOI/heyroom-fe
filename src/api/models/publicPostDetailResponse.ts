/* eslint-disable */
import type { PublicPostDetail } from './publicPostDetail';
import type { Error } from './error';

export interface PublicPostDetailResponse {
  success: boolean;
  data?: PublicPostDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
