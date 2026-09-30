/* eslint-disable */
import type { UserRoleDetail } from './userRoleDetail';

/**
 * @nullable
 */
export type UserRoleDetailListData = {
  count: number;
  rows: UserRoleDetail[];
  page?: number;
  pageSize?: number;
} | null;
