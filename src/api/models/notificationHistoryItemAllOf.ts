/* eslint-disable */
import type { NotificationHistoryItemAllOfDelivery } from './notificationHistoryItemAllOfDelivery';

export type NotificationHistoryItemAllOf = {
  /** @nullable */
  created_by: string | null;
  /** @nullable */
  template_id: string | null;
  delivery: NotificationHistoryItemAllOfDelivery;
  /** @minimum 0 */
  read_count: number;
};
