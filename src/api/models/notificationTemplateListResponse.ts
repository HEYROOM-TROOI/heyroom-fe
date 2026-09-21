/* eslint-disable */
import type { NotificationTemplateListResponseData } from './notificationTemplateListResponseData';
import type { Error } from './error';

export interface NotificationTemplateListResponse {
  success: boolean;
  /** @nullable */
  data?: NotificationTemplateListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
