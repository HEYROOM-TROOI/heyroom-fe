/* eslint-disable */
import type { RevokeSessionResponseData } from './revokeSessionResponseData';
import type { Error } from './error';

export interface RevokeSessionResponse {
  success: boolean;
  /** @nullable */
  data?: RevokeSessionResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
