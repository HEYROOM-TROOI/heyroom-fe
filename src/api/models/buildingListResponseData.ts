/* eslint-disable */
import type { Building } from './building';

/**
 * @nullable
 */
export type BuildingListResponseData = {
  count: number;
  rows: Building[];
  page: number;
  pageSize: number;
} | null;
