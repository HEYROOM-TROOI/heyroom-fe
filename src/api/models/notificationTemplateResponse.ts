/* eslint-disable */
import type { NotificationTemplateResponseData } from './notificationTemplateResponseData';
import type { Error } from './error';

export interface NotificationTemplateResponse {
  success: boolean;
  data?: NotificationTemplateResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
