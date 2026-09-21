/* eslint-disable */
import type { RoommateRequestListItem } from './roommateRequestListItem';

/**
 * @nullable
 */
export type RoommateRequestListData = {
  /** @minimum 0 */
  count: number;
  rows: RoommateRequestListItem[];
} | null;
