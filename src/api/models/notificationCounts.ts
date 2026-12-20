/* eslint-disable */
import type { NotificationCountsByCategory } from './notificationCountsByCategory';

export interface NotificationCounts {
  /** @minimum 0 */
  unread: number;
  /** @minimum 0 */
  action_unread: number;
  by_category: NotificationCountsByCategory;
}
