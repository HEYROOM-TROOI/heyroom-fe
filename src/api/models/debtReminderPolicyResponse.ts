/* eslint-disable */
import type { DebtReminderPolicyDetail } from './debtReminderPolicyDetail';
import type { Error } from './error';

export interface DebtReminderPolicyResponse {
  success: boolean;
  data?: DebtReminderPolicyDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
