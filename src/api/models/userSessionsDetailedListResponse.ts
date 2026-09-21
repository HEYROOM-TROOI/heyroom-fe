/* eslint-disable */
import type { UserSessionsDetailedListData } from './userSessionsDetailedListData';
import type { Error } from './error';

export interface UserSessionsDetailedListResponse {
  success: boolean;
  data?: UserSessionsDetailedListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
