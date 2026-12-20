/* eslint-disable */
import type { NotificationCategory } from './notificationCategory';

export type NotificationPreferencesUpdateBodyCategoriesItem = {
  category: NotificationCategory;
  push_enabled: boolean;
};
