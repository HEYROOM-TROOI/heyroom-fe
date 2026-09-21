/* eslint-disable */
import type { Building } from './building';

/**
 * @nullable
 */
export type BuildingListData = {
  count: number;
  rows: Building[];
  page: number;
  pageSize: number;
} | null;
