/* eslint-disable */
import type { PublicPropertyListResponseData } from './publicPropertyListResponseData';
import type { Error } from './error';

export interface PublicPropertyListResponse {
  success: boolean;
  /** @nullable */
  data?: PublicPropertyListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
