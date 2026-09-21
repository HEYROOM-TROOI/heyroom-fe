/* eslint-disable */
import type { UserSessionResponseData } from './userSessionResponseData';
import type { Error } from './error';

export interface UserSessionResponse {
  success: boolean;
  data?: UserSessionResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
