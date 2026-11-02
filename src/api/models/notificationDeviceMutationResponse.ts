/* eslint-disable */
import type { NotificationDeviceMutationResponseData } from './notificationDeviceMutationResponseData';
import type { Error } from './error';

export interface NotificationDeviceMutationResponse {
  success: boolean;
  data?: NotificationDeviceMutationResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
