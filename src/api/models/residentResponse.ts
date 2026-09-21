/* eslint-disable */
import type { ResidentResponseData } from './residentResponseData';
import type { Error } from './error';

export interface ResidentResponse {
  success: boolean;
  data?: ResidentResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
