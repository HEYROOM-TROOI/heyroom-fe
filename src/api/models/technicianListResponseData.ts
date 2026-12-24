/* eslint-disable */
import type { Technician } from './technician';

/**
 * @nullable
 */
export type TechnicianListResponseData = {
  count: number;
  rows: Technician[];
} | null;
