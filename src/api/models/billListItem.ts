/* eslint-disable */
import type { BillingPeriod } from './billingPeriod';
import type { BillListItemTotalAmount } from './billListItemTotalAmount';
import type { BillListItemPaidAmount } from './billListItemPaidAmount';
import type { BillListItemRemainingAmount } from './billListItemRemainingAmount';
import type { BillStatus } from './billStatus';

export interface BillListItem {
  id: string;
  contract_id: string;
  resident_id: string;
  property_id: string;
  property_name: string;
  room_name: string;
  resident_name: string;
  bill_code: string;
  period: BillingPeriod;
  total_amount: BillListItemTotalAmount;
  paid_amount: BillListItemPaidAmount;
  remaining_amount: BillListItemRemainingAmount;
  status: BillStatus;
  due_date: string;
  version: number;
  created_at: string;
}
