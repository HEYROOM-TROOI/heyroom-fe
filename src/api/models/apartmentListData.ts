/* eslint-disable */
import type { Apartment } from './apartment';

/**
 * @nullable
 */
export type ApartmentListData = {
  count: number;
  rows: Apartment[];
  page: number;
  pageSize: number;
} | null;
