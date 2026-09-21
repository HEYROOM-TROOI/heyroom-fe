/* eslint-disable */
import type { UserPasswordHistory } from './userPasswordHistory';

/**
 * @nullable
 */
export type UserPasswordHistoryListData = {
  count: number;
  rows: UserPasswordHistory[];
  page: number;
  pageSize: number;
} | null;
