/* eslint-disable */
import type { VerifyEmailResponseData } from './verifyEmailResponseData';
import type { Error } from './error';

export interface VerifyEmailResponse {
  success: boolean;
  data?: VerifyEmailResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
