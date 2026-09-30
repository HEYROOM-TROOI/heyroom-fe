/* eslint-disable */
import type { PublicPropertyDetailResponseData } from './publicPropertyDetailResponseData';
import type { Error } from './error';

export interface PublicPropertyDetailResponse {
  success: boolean;
  data?: PublicPropertyDetailResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
