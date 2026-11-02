/* eslint-disable */
import type { NotificationPreferencesUpdateBodyItemsItemNotificationType } from './notificationPreferencesUpdateBodyItemsItemNotificationType';
import type { NotificationPreferencesUpdateBodyItemsItemChannel } from './notificationPreferencesUpdateBodyItemsItemChannel';

export type NotificationPreferencesUpdateBodyItemsItem = {
  notification_type: NotificationPreferencesUpdateBodyItemsItemNotificationType;
  is_enabled: boolean;
  channel: NotificationPreferencesUpdateBodyItemsItemChannel;
};
