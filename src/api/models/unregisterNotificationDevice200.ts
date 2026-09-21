/* eslint-disable */
import type { UnregisterNotificationDevice200Data } from './unregisterNotificationDevice200Data';
import type { Error } from './error';

export type UnregisterNotificationDevice200 = {
  success: boolean;
  /** @nullable */
  data?: UnregisterNotificationDevice200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
