/* eslint-disable */
import type { PasswordResetToken } from './passwordResetToken';

/**
 * @nullable
 */
export type PasswordResetTokenListData = {
  count: number;
  rows: PasswordResetToken[];
  page: number;
  pageSize: number;
} | null;
