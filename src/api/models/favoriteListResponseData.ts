/* eslint-disable */
import type { FavoriteListingItem } from './favoriteListingItem';

/**
 * @nullable
 */
export type FavoriteListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: FavoriteListingItem[];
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
