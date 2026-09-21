/* eslint-disable */
import type { UserRoleResponseData } from './userRoleResponseData';
import type { Error } from './error';

export interface UserRoleResponse {
  success: boolean;
  data?: UserRoleResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
