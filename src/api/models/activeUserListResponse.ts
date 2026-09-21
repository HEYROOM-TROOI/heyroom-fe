/* eslint-disable */
import type { ActiveUserListData } from './activeUserListData';
import type { Error } from './error';

export interface ActiveUserListResponse {
  success: boolean;
  data?: ActiveUserListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
