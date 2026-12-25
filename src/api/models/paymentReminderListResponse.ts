/* eslint-disable */
import type { PaymentReminderListResponseData } from './paymentReminderListResponseData';
import type { Error } from './error';

export interface PaymentReminderListResponse {
  success: boolean;
  /** @nullable */
  data?: PaymentReminderListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
