/* eslint-disable */
import type { NotificationPreferencesUpdateBodyItemsItem } from './notificationPreferencesUpdateBodyItemsItem';
import type { NotificationPreferencesUpdateBodyCategoriesItem } from './notificationPreferencesUpdateBodyCategoriesItem';

export interface NotificationPreferencesUpdateBody {
  /**
   * @minItems 1
   * @maxItems 32
   */
  items?: NotificationPreferencesUpdateBodyItemsItem[];
  /**
   * @minItems 1
   * @maxItems 7
   */
  categories?: NotificationPreferencesUpdateBodyCategoriesItem[];
}
