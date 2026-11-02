/* eslint-disable */
import type { NotificationReadAllResponseData } from './notificationReadAllResponseData';
import type { Error } from './error';

export interface NotificationReadAllResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationReadAllResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
