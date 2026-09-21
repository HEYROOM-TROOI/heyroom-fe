/* eslint-disable */
import type { NotificationDevice } from './notificationDevice';
import type { Error } from './error';

export type GetNotificationDevices200 = {
  success: boolean;
  /** @nullable */
  data?: NotificationDevice[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
