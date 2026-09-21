/* eslint-disable */
import type { SessionListResponseData } from './sessionListResponseData';
import type { Error } from './error';

export interface SessionListResponse {
  success: boolean;
  /** @nullable */
  data?: SessionListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
