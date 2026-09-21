/* eslint-disable */
import type { DebtReminderPolicyListItem } from './debtReminderPolicyListItem';

/**
 * @nullable
 */
export type DebtReminderPolicyListData = {
  count: number;
  rows: DebtReminderPolicyListItem[];
  page: number;
  pageSize: number;
} | null;
