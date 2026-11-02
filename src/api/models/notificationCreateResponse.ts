/* eslint-disable */
import type { NotificationCampaign } from './notificationCampaign';
import type { Error } from './error';

export interface NotificationCreateResponse {
  success: boolean;
  data?: NotificationCampaign;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
