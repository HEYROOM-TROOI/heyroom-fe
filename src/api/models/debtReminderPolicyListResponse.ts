/* eslint-disable */
import type { DebtReminderPolicyListData } from './debtReminderPolicyListData';
import type { Error } from './error';

export interface DebtReminderPolicyListResponse {
  success: boolean;
  data?: DebtReminderPolicyListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
