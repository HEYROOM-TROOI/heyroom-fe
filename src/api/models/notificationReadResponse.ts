/* eslint-disable */
import type { NotificationReadResponseData } from './notificationReadResponseData';
import type { Error } from './error';

export interface NotificationReadResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationReadResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
