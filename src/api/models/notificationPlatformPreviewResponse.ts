/* eslint-disable */
import type { NotificationPlatformPreviewResponseData } from './notificationPlatformPreviewResponseData';
import type { Error } from './error';

export interface NotificationPlatformPreviewResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationPlatformPreviewResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
