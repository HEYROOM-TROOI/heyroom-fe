/* eslint-disable */
import type { BillingPaymentListItem } from './billingPaymentListItem';

/**
 * @nullable
 */
export type BillingPaymentListResponseData = {
  count: number;
  rows: BillingPaymentListItem[];
  page: number;
  pageSize: number;
} | null;
