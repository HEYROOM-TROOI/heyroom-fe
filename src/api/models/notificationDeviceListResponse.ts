/* eslint-disable */
import type { NotificationDeviceListResponseData } from './notificationDeviceListResponseData';
import type { Error } from './error';

export interface NotificationDeviceListResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationDeviceListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
