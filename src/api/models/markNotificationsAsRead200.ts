/* eslint-disable */
import type { MarkNotificationsAsRead200Data } from './markNotificationsAsRead200Data';
import type { Error } from './error';

export type MarkNotificationsAsRead200 = {
  success: boolean;
  /** @nullable */
  data?: MarkNotificationsAsRead200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
