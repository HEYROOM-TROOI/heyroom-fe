/* eslint-disable */
import type { AdminReviewQueueItem } from './adminReviewQueueItem';

/**
 * @nullable
 */
export type AdminReviewQueueResponseData = {
  /** @minimum 0 */
  count: number;
  rows: AdminReviewQueueItem[];
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  page: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  pageSize: number;
} | null;
