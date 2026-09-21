/* eslint-disable */
import type { NotificationPreference } from './notificationPreference';
import type { Error } from './error';

export type UpdateNotificationPreferences200 = {
  success: boolean;
  /** @nullable */
  data?: NotificationPreference[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
