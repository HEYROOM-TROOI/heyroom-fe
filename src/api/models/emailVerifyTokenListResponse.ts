/* eslint-disable */
import type { EmailVerifyTokenListData } from './emailVerifyTokenListData';
import type { Error } from './error';

export interface EmailVerifyTokenListResponse {
  success: boolean;
  data?: EmailVerifyTokenListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
