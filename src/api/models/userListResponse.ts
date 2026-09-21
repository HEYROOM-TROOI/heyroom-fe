/* eslint-disable */
import type { UserListData } from './userListData';
import type { Error } from './error';

export interface UserListResponse {
  success: boolean;
  data?: UserListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
