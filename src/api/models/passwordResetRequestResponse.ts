/* eslint-disable */
import type { PasswordResetRequestResponseData } from './passwordResetRequestResponseData';
import type { Error } from './error';

export interface PasswordResetRequestResponse {
  success: boolean;
  data?: PasswordResetRequestResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
