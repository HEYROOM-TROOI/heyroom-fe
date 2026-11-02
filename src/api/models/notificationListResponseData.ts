/* eslint-disable */
import type { NotificationInboxItem } from './notificationInboxItem';

/**
 * @nullable
 */
export type NotificationListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: NotificationInboxItem[];
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  page: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  pageSize: number;
  /** @minimum 0 */
  unread_count: number;
} | null;
