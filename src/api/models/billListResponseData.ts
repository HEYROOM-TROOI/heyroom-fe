/* eslint-disable */
import type { BillListItem } from './billListItem';

/**
 * @nullable
 */
export type BillListResponseData = {
  count: number;
  rows: BillListItem[];
  page: number;
  pageSize: number;
} | null;
