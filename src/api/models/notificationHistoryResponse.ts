/* eslint-disable */
import type { NotificationHistoryResponseData } from './notificationHistoryResponseData';
import type { Error } from './error';

export interface NotificationHistoryResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationHistoryResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
