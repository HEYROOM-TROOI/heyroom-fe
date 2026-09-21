/* eslint-disable */
import type { ProfileResponseData } from './profileResponseData';
import type { Error } from './error';

export interface ProfileResponse {
  success: boolean;
  data?: ProfileResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
