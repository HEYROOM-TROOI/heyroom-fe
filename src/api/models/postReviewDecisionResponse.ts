/* eslint-disable */
import type { PostReviewDecisionResponseData } from './postReviewDecisionResponseData';
import type { Error } from './error';

export interface PostReviewDecisionResponse {
  success: boolean;
  data?: PostReviewDecisionResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
