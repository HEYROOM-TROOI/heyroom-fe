/* eslint-disable */
import type { BillingGenerationResponseData } from './billingGenerationResponseData';
import type { Error } from './error';

export interface BillingGenerationResponse {
  success: boolean;
  /** @nullable */
  data?: BillingGenerationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
