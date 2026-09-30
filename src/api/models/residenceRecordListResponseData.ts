/* eslint-disable */
import type { ResidenceRecord } from './residenceRecord';

/**
 * @nullable
 */
export type ResidenceRecordListResponseData = {
  count: number;
  rows: ResidenceRecord[];
  page: number;
  pageSize: number;
} | null;
