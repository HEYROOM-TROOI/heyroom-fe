/* eslint-disable */
import type { NotificationCategory } from './notificationCategory';

export interface NotificationCategoryPreference {
  category: NotificationCategory;
  push_enabled: boolean;
  locked: boolean;
}
