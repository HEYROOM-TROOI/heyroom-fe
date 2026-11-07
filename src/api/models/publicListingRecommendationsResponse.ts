/* eslint-disable */
import type { PublicListingRecommendationsResponseData } from './publicListingRecommendationsResponseData';
import type { Error } from './error';

export interface PublicListingRecommendationsResponse {
  success: boolean;
  /** @nullable */
  data?: PublicListingRecommendationsResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
