/* eslint-disable */
import type { AiRequestResponseData } from './aiRequestResponseData';
import type { Error } from './error';

export interface AiRequestResponse {
  success: boolean;
  /** @nullable */
  data?: AiRequestResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
