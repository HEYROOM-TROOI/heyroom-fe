/* eslint-disable */
import type { Permission } from './permission';

/**
 * @nullable
 */
export type PermissionListData = {
  count: number;
  rows: Permission[];
  page: number;
  pageSize: number;
} | null;
