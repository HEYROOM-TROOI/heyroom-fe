/* eslint-disable */
import type { BillingPaymentListResponseData } from './billingPaymentListResponseData';
import type { Error } from './error';

export interface BillingPaymentListResponse {
  success: boolean;
  /** @nullable */
  data?: BillingPaymentListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
