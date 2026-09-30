/* eslint-disable */
import type { ResidentListResponseData } from './residentListResponseData';
import type { Error } from './error';

export interface ResidentListResponse {
  success: boolean;
  /** @nullable */
  data?: ResidentListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
