/* eslint-disable */
import type { BatchLinkResult } from './batchLinkResult';
import type { Error } from './error';

export interface BatchLinkResponse {
  success: boolean;
  data?: BatchLinkResult;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
