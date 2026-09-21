/* eslint-disable */
import type { DeadLetterReplayResponseData } from './deadLetterReplayResponseData';
import type { Error } from './error';

export interface DeadLetterReplayResponse {
  success: boolean;
  /** @nullable */
  data?: DeadLetterReplayResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
