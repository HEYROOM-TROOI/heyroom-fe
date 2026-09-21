/* eslint-disable */
import type { DeleteNotification200Data } from './deleteNotification200Data';
import type { Error } from './error';

export type DeleteNotification200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteNotification200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
