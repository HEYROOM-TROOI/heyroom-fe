/* eslint-disable */
import type { UserSessionsDetailed } from './userSessionsDetailed';

/**
 * @nullable
 */
export type UserSessionsDetailedListData = {
  count: number;
  rows: UserSessionsDetailed[];
  page: number;
  pageSize: number;
} | null;
