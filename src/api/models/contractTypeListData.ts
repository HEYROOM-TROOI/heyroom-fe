/* eslint-disable */
import type { ContractType } from './contractType';

/**
 * @nullable
 */
export type ContractTypeListData = {
  count: number;
  rows: ContractType[];
  page: number;
  pageSize: number;
} | null;
