/* eslint-disable */
import type { OwnerApplicationAdmin } from './ownerApplicationAdmin';

/**
 * @nullable
 */
export type OwnerApplicationListResponseData = {
  count: number;
  rows: OwnerApplicationAdmin[];
  page: number;
  pageSize: number;
} | null;
