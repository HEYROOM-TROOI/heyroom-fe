/* eslint-disable */
import type { BedResponseData } from './bedResponseData';
import type { Error } from './error';

export interface BedResponse {
  success: boolean;
  data?: BedResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
