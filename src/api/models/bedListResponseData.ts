/* eslint-disable */
import type { Bed } from './bed';

/**
 * @nullable
 */
export type BedListResponseData = {
  count: number;
  rows: Bed[];
  page: number;
  pageSize: number;
} | null;
