/* eslint-disable */
import type { OwnerDirectoryOwner } from './ownerDirectoryOwner';

/**
 * @nullable
 */
export type OwnerDirectoryListData = {
  count: number;
  rows: OwnerDirectoryOwner[];
  page: number;
  pageSize: number;
} | null;
