/* eslint-disable */
import type { UserSession } from './userSession';

/**
 * @nullable
 */
export type UserSessionListData = {
  count: number;
  rows: UserSession[];
  page: number;
  pageSize: number;
} | null;
