/* eslint-disable */
import type { SystemConfig } from './systemConfig';

/**
 * @nullable
 */
export type SystemConfigListResponseData = {
  count: number;
  rows: SystemConfig[];
  page: number;
  pageSize: number;
} | null;
