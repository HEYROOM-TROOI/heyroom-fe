/* eslint-disable */
import type { UserPasswordHistoryResponseData } from './userPasswordHistoryResponseData';
import type { Error } from './error';

export interface UserPasswordHistoryResponse {
  success: boolean;
  data?: UserPasswordHistoryResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
