/* eslint-disable */
import type { BillingPaymentResponseDataAmount } from './billingPaymentResponseDataAmount';
import type { BillingPaymentMethod } from './billingPaymentMethod';

/**
 * @nullable
 */
export type BillingPaymentResponseData = {
  id: string;
  bill_id: string;
  amount: BillingPaymentResponseDataAmount;
  method: BillingPaymentMethod;
  status: string;
  /** @nullable */
  idempotency_key: string | null;
  /** @nullable */
  rejection_reason: string | null;
} | null;
