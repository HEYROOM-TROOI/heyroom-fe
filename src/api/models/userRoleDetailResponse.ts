/* eslint-disable */
import type { UserRoleDetailResponseData } from './userRoleDetailResponseData';
import type { Error } from './error';

export interface UserRoleDetailResponse {
  success: boolean;
  data?: UserRoleDetailResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
