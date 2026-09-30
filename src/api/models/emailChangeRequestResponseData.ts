/* eslint-disable */

/**
 * @nullable
 */
export type EmailChangeRequestResponseData = {
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  expires_in_seconds: number;
  /**
   * @minLength 6
   * @maxLength 6
   */
  dev_code?: string;
} | null;
