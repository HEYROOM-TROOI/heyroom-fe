/* eslint-disable */
import type { UserAuthListData } from './userAuthListData';
import type { Error } from './error';

export interface UserAuthListResponse {
  success: boolean;
  data?: UserAuthListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
