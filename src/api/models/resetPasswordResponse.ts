/* eslint-disable */
import type { ResetPasswordResponseData } from './resetPasswordResponseData';
import type { Error } from './error';

export interface ResetPasswordResponse {
  success: boolean;
  data?: ResetPasswordResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
