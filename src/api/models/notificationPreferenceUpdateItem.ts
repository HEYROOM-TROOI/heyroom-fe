/* eslint-disable */
import type { NotificationPreferenceUpdateItemNotificationType } from './notificationPreferenceUpdateItemNotificationType';
import type { NotificationPreferenceUpdateItemChannel } from './notificationPreferenceUpdateItemChannel';

export type NotificationPreferenceUpdateItem = {
  notification_type: NotificationPreferenceUpdateItemNotificationType;
  channel: NotificationPreferenceUpdateItemChannel;
  is_enabled?: boolean;
  quiet_hours_start?: string;
  quiet_hours_end?: string;
};
