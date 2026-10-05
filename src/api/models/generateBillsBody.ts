/* eslint-disable */
import type { BillingPeriod } from './billingPeriod';

export interface GenerateBillsBody {
  period: BillingPeriod;
  property_id: string;
}
