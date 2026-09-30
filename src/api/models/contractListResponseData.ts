/* eslint-disable */
import type { Contract } from './contract';

/**
 * @nullable
 */
export type ContractListResponseData = {
  count: number;
  rows: Contract[];
  page: number;
  pageSize: number;
} | null;
