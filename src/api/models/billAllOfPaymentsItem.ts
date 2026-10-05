/* eslint-disable */
import type { BillAllOfPaymentsItemAmount } from './billAllOfPaymentsItemAmount';
import type { BillingPaymentMethod } from './billingPaymentMethod';

export type BillAllOfPaymentsItem = {
  id: string;
  amount: BillAllOfPaymentsItemAmount;
  method: BillingPaymentMethod;
  status: string;
  /** @nullable */
  paid_at: string | null;
  /** @nullable */
  confirmed_at: string | null;
  /** @nullable */
  note: string | null;
  /** @nullable */
  rejection_reason: string | null;
};
