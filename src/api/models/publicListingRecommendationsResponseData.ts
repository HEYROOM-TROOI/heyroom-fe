/* eslint-disable */
import type { PublicPropertyListing } from './publicPropertyListing';

/**
 * @nullable
 */
export type PublicListingRecommendationsResponseData = {
  /**
   * @minimum 0
   * @maximum 12
   */
  count: number;
  /** @maxItems 12 */
  rows: PublicPropertyListing[];
} | null;
