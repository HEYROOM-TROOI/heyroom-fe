/* eslint-disable */
import type { ContractType } from './contractType';

/**
 * @nullable
 */
export type ContractTypeListResponseData = {
  rows: ContractType[];
  count: number;
  page: number;
  pageSize: number;
} | null;
