/* eslint-disable */
import type { NotificationCampaignStatus } from './notificationCampaignStatus';
import type { NotificationCampaignAudienceType } from './notificationCampaignAudienceType';

/**
 * @nullable
 */
export type NotificationCampaign = {
  id: string;
  status: NotificationCampaignStatus;
  title: string;
  /** @nullable */
  body: string | null;
  type: string;
  audience_type: NotificationCampaignAudienceType;
  /** @nullable */
  property_id: string | null;
  /** @nullable */
  building_id: string | null;
  /** @nullable */
  room_id: string | null;
  /** @minimum 0 */
  recipient_count: number;
  channels: string[];
  /** @nullable */
  deep_link: string | null;
  /** @nullable */
  scheduled_at: string | null;
  /** @nullable */
  sent_at: string | null;
  /** @nullable */
  cancelled_at: string | null;
  created_at: string;
} | null;
