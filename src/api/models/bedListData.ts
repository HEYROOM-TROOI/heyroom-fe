/* eslint-disable */
import type { Bed } from './bed';

/**
 * @nullable
 */
export type BedListData = {
  count: number;
  rows: Bed[];
  page: number;
  pageSize: number;
} | null;
