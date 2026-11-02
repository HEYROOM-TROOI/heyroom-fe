/* eslint-disable */
import type { AdminReviewQueueResponseData } from './adminReviewQueueResponseData';
import type { Error } from './error';

export interface AdminReviewQueueResponse {
  success: boolean;
  /** @nullable */
  data?: AdminReviewQueueResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
