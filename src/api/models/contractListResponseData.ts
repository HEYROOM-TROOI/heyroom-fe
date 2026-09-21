/* eslint-disable */
import type { Contract } from './contract';

/**
 * @nullable
 */
export type ContractListResponseData = {
  items: Contract[];
  total: number;
  page: number;
  limit: number;
} | null;
