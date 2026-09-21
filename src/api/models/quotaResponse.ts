/* eslint-disable */
import type { QuotaResponseData } from './quotaResponseData';
import type { Error } from './error';

export interface QuotaResponse {
  success: boolean;
  data?: QuotaResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
