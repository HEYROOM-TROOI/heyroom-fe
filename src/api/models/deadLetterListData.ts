/* eslint-disable */
import type { DeadLetterItem } from './deadLetterItem';

/**
 * @nullable
 */
export type DeadLetterListData = {
  count: number;
  rows: DeadLetterItem[];
  page: number;
  pageSize: number;
} | null;
