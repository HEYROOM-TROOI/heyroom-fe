/* eslint-disable */
import type { PasswordResetTokenResponseData } from './passwordResetTokenResponseData';
import type { Error } from './error';

export interface PasswordResetTokenResponse {
  success: boolean;
  data?: PasswordResetTokenResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
