/* eslint-disable */
import type { BillingPaymentResponseData } from './billingPaymentResponseData';
import type { Error } from './error';

export interface BillingPaymentResponse {
  success: boolean;
  /** @nullable */
  data?: BillingPaymentResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
