/* eslint-disable */
import type { ResidentWithResidence } from './residentWithResidence';

/**
 * @nullable
 */
export type ResidentListData = {
  count: number;
  rows: ResidentWithResidence[];
  page: number;
  pageSize: number;
} | null;
