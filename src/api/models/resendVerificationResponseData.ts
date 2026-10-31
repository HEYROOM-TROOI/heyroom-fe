/* eslint-disable */

/**
 * @nullable
 */
export type ResendVerificationResponseData = {
  sent: boolean;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  retry_after_seconds?: number;
} | null;
