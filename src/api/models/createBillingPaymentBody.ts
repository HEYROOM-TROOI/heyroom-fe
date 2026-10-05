/* eslint-disable */
import type { BillingPaymentMethod } from './billingPaymentMethod';

export interface CreateBillingPaymentBody {
  /**
   * @minimum 0
   * @maximum 1000000000
   * @exclusiveMinimum
   */
  amount: number;
  method: BillingPaymentMethod;
  /** @maxLength 1000 */
  note?: string;
  /**
   * @minLength 16
   * @maxLength 120
   */
  idempotency_key: string;
}
