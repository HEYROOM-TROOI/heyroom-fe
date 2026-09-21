/* eslint-disable */
import type { DeleteNotificationTemplate200Data } from './deleteNotificationTemplate200Data';
import type { Error } from './error';

export type DeleteNotificationTemplate200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteNotificationTemplate200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
