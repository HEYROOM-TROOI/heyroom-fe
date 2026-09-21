/* eslint-disable */
import type { PasswordResetSubmitResponseData } from './passwordResetSubmitResponseData';
import type { Error } from './error';

export interface PasswordResetSubmitResponse {
  success: boolean;
  /** @nullable */
  data?: PasswordResetSubmitResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
