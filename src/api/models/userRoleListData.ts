/* eslint-disable */
import type { UserRole } from './userRole';

/**
 * @nullable
 */
export type UserRoleListData = {
  count: number;
  rows: UserRole[];
  page: number;
  pageSize: number;
} | null;
