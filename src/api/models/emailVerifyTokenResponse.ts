/* eslint-disable */
import type { EmailVerifyTokenResponseData } from './emailVerifyTokenResponseData';
import type { Error } from './error';

export interface EmailVerifyTokenResponse {
  success: boolean;
  data?: EmailVerifyTokenResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
