/* eslint-disable */
import type { Error } from './error';

export interface ErrorResponse {
  success: boolean;
  /** @nullable */
  data?: Error[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
