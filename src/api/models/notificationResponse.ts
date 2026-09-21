/* eslint-disable */
import type { NotificationResponseData } from './notificationResponseData';
import type { Error } from './error';

export interface NotificationResponse {
  success: boolean;
  data?: NotificationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
