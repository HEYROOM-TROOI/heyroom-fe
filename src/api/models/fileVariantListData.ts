/* eslint-disable */
import type { FileVariant } from './fileVariant';

/**
 * @nullable
 */
export type FileVariantListData = {
  count: number;
  rows: FileVariant[];
  page: number;
  pageSize: number;
} | null;
