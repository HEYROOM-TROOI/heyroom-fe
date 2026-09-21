/* eslint-disable */
import type { BillListItem } from './billListItem';

/**
 * @nullable
 */
export type BillListData = {
  count: number;
  rows: BillListItem[];
  page: number;
  pageSize: number;
} | null;
