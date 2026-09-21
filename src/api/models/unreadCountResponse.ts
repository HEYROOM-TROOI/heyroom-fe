/* eslint-disable */
import type { UnreadCountData } from './unreadCountData';
import type { Error } from './error';

export interface UnreadCountResponse {
  success: boolean;
  data?: UnreadCountData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
