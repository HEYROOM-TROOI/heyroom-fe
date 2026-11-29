/* eslint-disable */
import type { AdminPostListItem } from './adminPostListItem';

/**
 * @nullable
 */
export type AdminPostListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: AdminPostListItem[];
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
