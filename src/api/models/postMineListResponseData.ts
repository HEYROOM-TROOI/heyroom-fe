/* eslint-disable */
import type { OwnerPost } from './ownerPost';

/**
 * @nullable
 */
export type PostMineListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: OwnerPost[];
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
