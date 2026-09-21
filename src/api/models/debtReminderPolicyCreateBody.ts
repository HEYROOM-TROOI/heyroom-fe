/* eslint-disable */
import type { DebtReminderPolicyCreateBodyReminderType } from './debtReminderPolicyCreateBodyReminderType';
import type { DebtReminderPolicyCreateBodyChannelsItem } from './debtReminderPolicyCreateBodyChannelsItem';
import type { DebtReminderPolicyCreateBodyStatus } from './debtReminderPolicyCreateBodyStatus';
import type { PolicyTargetEntry } from './policyTargetEntry';

export interface DebtReminderPolicyCreateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  name: string;
  reminderType: DebtReminderPolicyCreateBodyReminderType;
  daysOffset: number;
  /** @pattern ^([0-1]\d|2[0-3]):([0-5]\d)$ */
  sendTime: string;
  /** @minItems 1 */
  channels: DebtReminderPolicyCreateBodyChannelsItem[];
  status?: DebtReminderPolicyCreateBodyStatus;
  /** @minItems 1 */
  targets: PolicyTargetEntry[];
}
