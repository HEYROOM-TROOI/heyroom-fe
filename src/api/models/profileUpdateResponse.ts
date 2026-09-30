/* eslint-disable */
import type { ProfileUpdateResponseData } from './profileUpdateResponseData';
import type { Error } from './error';

export interface ProfileUpdateResponse {
  success: boolean;
  /** @nullable */
  data?: ProfileUpdateResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
