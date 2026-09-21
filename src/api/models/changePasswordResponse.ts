/* eslint-disable */
import type { ChangePasswordResponseData } from './changePasswordResponseData';
import type { Error } from './error';

export interface ChangePasswordResponse {
  success: boolean;
  data?: ChangePasswordResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
