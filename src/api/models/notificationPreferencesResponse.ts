/* eslint-disable */
import type { NotificationPreferencesResponseData } from './notificationPreferencesResponseData';
import type { Error } from './error';

export interface NotificationPreferencesResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationPreferencesResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
