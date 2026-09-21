/* eslint-disable */
import type { SendConfirmOtpResponseData } from './sendConfirmOtpResponseData';
import type { Error } from './error';

export interface SendConfirmOtpResponse {
  success: boolean;
  data?: SendConfirmOtpResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
