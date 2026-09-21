/* eslint-disable */
import type { ActiveUser } from './activeUser';

/**
 * @nullable
 */
export type ActiveUserListData = {
  count: number;
  rows: ActiveUser[];
  page: number;
  pageSize: number;
} | null;
