/* eslint-disable */
import type { UserSessionListData } from './userSessionListData';
import type { Error } from './error';

export interface UserSessionListResponse {
  success: boolean;
  data?: UserSessionListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
