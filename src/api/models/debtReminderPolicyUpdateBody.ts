/* eslint-disable */
import type { DebtReminderPolicyUpdateBodyReminderType } from './debtReminderPolicyUpdateBodyReminderType';
import type { DebtReminderPolicyUpdateBodyChannelsItem } from './debtReminderPolicyUpdateBodyChannelsItem';
import type { DebtReminderPolicyUpdateBodyStatus } from './debtReminderPolicyUpdateBodyStatus';
import type { PolicyTargetEntry } from './policyTargetEntry';

export interface DebtReminderPolicyUpdateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  name?: string;
  reminderType?: DebtReminderPolicyUpdateBodyReminderType;
  daysOffset?: number;
  /** @pattern ^([0-1]\d|2[0-3]):([0-5]\d)$ */
  sendTime?: string;
  /** @minItems 1 */
  channels?: DebtReminderPolicyUpdateBodyChannelsItem[];
  status?: DebtReminderPolicyUpdateBodyStatus;
  /** @minItems 1 */
  targets?: PolicyTargetEntry[];
}
