/* eslint-disable */
import type { DebtReminderPolicyListItemChannels } from './debtReminderPolicyListItemChannels';

export interface DebtReminderPolicyListItem {
  id: string;
  name: string;
  reminder_type: string;
  days_offset: number;
  send_time: string;
  /** @nullable */
  channels?: DebtReminderPolicyListItemChannels;
  status: string;
  /** @nullable */
  created_by: string | null;
  /** @nullable */
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}
