/* eslint-disable */
import type { NotificationUnreadCountResponseData } from './notificationUnreadCountResponseData';
import type { Error } from './error';

export interface NotificationUnreadCountResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationUnreadCountResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
