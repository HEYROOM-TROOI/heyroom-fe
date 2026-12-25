/* eslint-disable */
import type { PaymentReminder } from './paymentReminder';
import type { PaymentReminderListResponseDataSummary } from './paymentReminderListResponseDataSummary';

/**
 * @nullable
 */
export type PaymentReminderListResponseData = {
  count: number;
  rows: PaymentReminder[];
  page: number;
  pageSize: number;
  manual_interval_hours: number;
  summary: PaymentReminderListResponseDataSummary;
} | null;
