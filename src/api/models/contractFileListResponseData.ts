/* eslint-disable */
import type { ContractFile } from './contractFile';

/**
 * @nullable
 */
export type ContractFileListResponseData = {
  items: ContractFile[];
  total: number;
  page: number;
  limit: number;
} | null;
