/* eslint-disable */
import type { EmailVerifyToken } from './emailVerifyToken';

/**
 * @nullable
 */
export type EmailVerifyTokenListData = {
  count: number;
  rows: EmailVerifyToken[];
  page: number;
  pageSize: number;
} | null;
