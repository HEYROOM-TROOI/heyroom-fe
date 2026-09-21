/* eslint-disable */
import type { ActiveUserResponseData } from './activeUserResponseData';
import type { Error } from './error';

export interface ActiveUserResponse {
  success: boolean;
  data?: ActiveUserResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
