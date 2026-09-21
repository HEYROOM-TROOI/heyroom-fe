/* eslint-disable */
import type { UserAuth } from './userAuth';

/**
 * @nullable
 */
export type UserAuthListData = {
  count: number;
  rows: UserAuth[];
  page: number;
  pageSize: number;
} | null;
