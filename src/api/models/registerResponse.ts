/* eslint-disable */
import type { RegisterResponseData } from './registerResponseData';
import type { Error } from './error';

export interface RegisterResponse {
  success: boolean;
  data?: RegisterResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
