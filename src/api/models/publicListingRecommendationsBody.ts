/* eslint-disable */

export interface PublicListingRecommendationsBody {
  /**
   * @minLength 1
   * @maxLength 100
   */
  city?: string;
  /**
   * @minimum -90
   * @maximum 90
   */
  latitude?: number;
  /**
   * @minimum -180
   * @maximum 180
   */
  longitude?: number;
  /**
   * @minimum 1
   * @maximum 12
   */
  limit?: number;
}
