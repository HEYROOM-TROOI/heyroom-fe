/* eslint-disable */
import type { Property } from './property';

/**
 * @nullable
 */
export type PropertyListResponseData = {
  count: number;
  rows: Property[];
  page: number;
  pageSize: number;
} | null;
