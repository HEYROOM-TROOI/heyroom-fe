/* eslint-disable */
import type { PaymentReminderSentResponseData } from './paymentReminderSentResponseData';
import type { Error } from './error';

export interface PaymentReminderSentResponse {
  success: boolean;
  /** @nullable */
  data?: PaymentReminderSentResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
