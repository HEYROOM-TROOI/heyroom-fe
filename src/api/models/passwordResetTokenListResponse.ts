/* eslint-disable */
import type { PasswordResetTokenListData } from './passwordResetTokenListData';
import type { Error } from './error';

export interface PasswordResetTokenListResponse {
  success: boolean;
  data?: PasswordResetTokenListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
