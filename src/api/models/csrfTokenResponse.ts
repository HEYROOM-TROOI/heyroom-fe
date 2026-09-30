/* eslint-disable */
import type { CsrfTokenResponseData } from './csrfTokenResponseData';
import type { Error } from './error';

export interface CsrfTokenResponse {
  success: boolean;
  /** @nullable */
  data?: CsrfTokenResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
