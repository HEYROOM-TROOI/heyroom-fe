/* eslint-disable */
import type { MobileLoginData } from './mobileLoginData';
import type { Error } from './error';

export interface ZaloLoginResponse {
  success: boolean;
  data?: MobileLoginData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
