/* eslint-disable */

/**
 * @nullable
 */
export type AiQuota = {
  /** @minimum 0 */
  used_today: number;
  /** @minimum 0 */
  limit_today: number;
} | null;
