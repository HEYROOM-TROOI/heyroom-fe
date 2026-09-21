/* eslint-disable */
import type { RoommateRequestDetail } from './roommateRequestDetail';
import type { Error } from './error';

export interface RoommateRequestResponse {
  success: boolean;
  data?: RoommateRequestDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
