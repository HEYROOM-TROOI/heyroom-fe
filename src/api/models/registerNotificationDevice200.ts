/* eslint-disable */
import type { RegisterNotificationDevice200Data } from './registerNotificationDevice200Data';
import type { Error } from './error';

export type RegisterNotificationDevice200 = {
  success: boolean;
  data?: RegisterNotificationDevice200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
