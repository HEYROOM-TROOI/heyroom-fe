/* eslint-disable */
import type { UserResponseData } from './userResponseData';
import type { Error } from './error';

export interface UserResponse {
  success: boolean;
  data?: UserResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
