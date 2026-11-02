/* eslint-disable */
import type { NotificationPreferencesUpdateBodyItemsItem } from './notificationPreferencesUpdateBodyItemsItem';

export interface NotificationPreferencesUpdateBody {
  /**
   * @minItems 1
   * @maxItems 32
   */
  items: NotificationPreferencesUpdateBodyItemsItem[];
}
