/* eslint-disable */
import type { DebtReminderPolicyDetailChannels } from './debtReminderPolicyDetailChannels';
import type { PolicyTarget } from './policyTarget';

/**
 * @nullable
 */
export type DebtReminderPolicyDetail = {
  id: string;
  name: string;
  reminder_type: string;
  days_offset: number;
  send_time: string;
  /** @nullable */
  channels?: DebtReminderPolicyDetailChannels;
  status: string;
  targets: PolicyTarget[];
  /** @nullable */
  created_by: string | null;
  /** @nullable */
  updated_by: string | null;
  created_at: string;
  updated_at: string;
} | null;
