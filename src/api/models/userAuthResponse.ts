/* eslint-disable */
import type { UserAuthResponseData } from './userAuthResponseData';
import type { Error } from './error';

export interface UserAuthResponse {
  success: boolean;
  data?: UserAuthResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
