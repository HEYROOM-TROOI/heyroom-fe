/* eslint-disable */
import type { NotificationCategory } from './notificationCategory';
import type { NotificationLevel } from './notificationLevel';
import type { NotificationInboxItemEntity } from './notificationInboxItemEntity';

export interface NotificationInboxItem {
  id: string;
  message_id: string;
  title: string;
  /** @nullable */
  body: string | null;
  type: string;
  channel: string;
  /** @nullable */
  deep_link: string | null;
  /** @nullable */
  read_at: string | null;
  created_at: string;
  category: NotificationCategory;
  level: NotificationLevel;
  urgent: boolean;
  /** @nullable */
  event_key: string | null;
  /** @nullable */
  entity: NotificationInboxItemEntity;
  /** @nullable */
  property_name: string | null;
}
