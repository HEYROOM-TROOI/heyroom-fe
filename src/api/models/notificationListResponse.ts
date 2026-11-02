/* eslint-disable */
import type { NotificationListResponseData } from './notificationListResponseData';
import type { Error } from './error';

export interface NotificationListResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
