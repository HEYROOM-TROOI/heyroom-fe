/* eslint-disable */
import type { NotificationPreference } from './notificationPreference';
import type { NotificationCategoryPreference } from './notificationCategoryPreference';

/**
 * @nullable
 */
export type NotificationPreferencesResponseData = {
  preferences: NotificationPreference[];
  categories: NotificationCategoryPreference[];
} | null;
