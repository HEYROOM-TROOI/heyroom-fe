/* eslint-disable */
import type { NotificationPreferenceNotificationType } from './notificationPreferenceNotificationType';
import type { NotificationPreferenceChannel } from './notificationPreferenceChannel';

export interface NotificationPreference {
  notification_type: NotificationPreferenceNotificationType;
  channel: NotificationPreferenceChannel;
  is_enabled: boolean;
}
