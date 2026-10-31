/* eslint-disable */
import type { ResendVerificationResponseData } from './resendVerificationResponseData';
import type { Error } from './error';

export interface ResendVerificationResponse {
  success: boolean;
  data?: ResendVerificationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
