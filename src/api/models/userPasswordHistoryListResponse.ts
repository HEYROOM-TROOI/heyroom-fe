/* eslint-disable */
import type { UserPasswordHistoryListData } from './userPasswordHistoryListData';
import type { Error } from './error';

export interface UserPasswordHistoryListResponse {
  success: boolean;
  data?: UserPasswordHistoryListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
