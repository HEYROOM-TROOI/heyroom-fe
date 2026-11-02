/* eslint-disable */
import type { PublicPostListItem } from './publicPostListItem';

/**
 * @nullable
 */
export type PublicPostListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: PublicPostListItem[];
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
