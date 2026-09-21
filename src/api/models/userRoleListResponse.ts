/* eslint-disable */
import type { UserRoleListData } from './userRoleListData';
import type { Error } from './error';

export interface UserRoleListResponse {
  success: boolean;
  data?: UserRoleListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
