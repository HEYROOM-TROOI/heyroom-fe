/* eslint-disable */
import type { Technician } from './technician';

/**
 * @nullable
 */
export type TechnicianListData = {
  count: number;
  rows: Technician[];
  page: number;
  pageSize: number;
} | null;
