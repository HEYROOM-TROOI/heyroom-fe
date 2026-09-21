/* eslint-disable */
import type { NotificationListData } from './notificationListData';
import type { Error } from './error';

export interface NotificationListResponse {
  success: boolean;
  data?: NotificationListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
