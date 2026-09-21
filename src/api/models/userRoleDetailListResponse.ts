/* eslint-disable */
import type { UserRoleDetailListData } from './userRoleDetailListData';
import type { Error } from './error';

export interface UserRoleDetailListResponse {
  success: boolean;
  data?: UserRoleDetailListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
