/* eslint-disable */
import type { Resident } from './resident';

/**
 * @nullable
 */
export type ResidentListResponseData = {
  count: number;
  rows: Resident[];
  page: number;
  pageSize: number;
} | null;
