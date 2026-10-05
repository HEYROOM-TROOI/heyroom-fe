/* eslint-disable */
import type { BillingPaymentListItemAmount } from './billingPaymentListItemAmount';
import type { BillingPaymentMethod } from './billingPaymentMethod';
import type { BillingPaymentListItemStatus } from './billingPaymentListItemStatus';

export interface BillingPaymentListItem {
  id: string;
  bill_id: string;
  bill_code: string;
  property_id: string;
  property_name: string;
  room_name: string;
  resident_id: string;
  resident_name: string;
  amount: BillingPaymentListItemAmount;
  method: BillingPaymentMethod;
  status: BillingPaymentListItemStatus;
  /** @nullable */
  rejection_reason: string | null;
  created_at: string;
  /** @nullable */
  paid_at: string | null;
  /** @nullable */
  confirmed_at: string | null;
  /** @nullable */
  note: string | null;
}
