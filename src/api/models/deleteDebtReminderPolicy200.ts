/* eslint-disable */
import type { DeleteDebtReminderPolicy200Data } from './deleteDebtReminderPolicy200Data';
import type { Error } from './error';

export type DeleteDebtReminderPolicy200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteDebtReminderPolicy200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
