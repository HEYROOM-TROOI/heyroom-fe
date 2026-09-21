/* eslint-disable */
import type { RoommateRequestCheckInResponseData } from './roommateRequestCheckInResponseData';
import type { Error } from './error';

export interface RoommateRequestCheckInResponse {
  success: boolean;
  data?: RoommateRequestCheckInResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
