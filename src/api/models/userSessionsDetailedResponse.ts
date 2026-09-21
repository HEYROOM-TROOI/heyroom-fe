/* eslint-disable */
import type { UserSessionsDetailedResponseData } from './userSessionsDetailedResponseData';
import type { Error } from './error';

export interface UserSessionsDetailedResponse {
  success: boolean;
  data?: UserSessionsDetailedResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
