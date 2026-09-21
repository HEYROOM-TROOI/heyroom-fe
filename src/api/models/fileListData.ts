/* eslint-disable */
import type { File } from './file';

/**
 * @nullable
 */
export type FileListData = {
  count: number;
  rows: File[];
  page: number;
  pageSize: number;
} | null;
