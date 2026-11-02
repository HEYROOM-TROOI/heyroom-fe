/* eslint-disable */
import type { NotificationHistoryItem } from './notificationHistoryItem';

/**
 * @nullable
 */
export type NotificationHistoryResponseData = {
  /** @minimum 0 */
  count: number;
  rows: NotificationHistoryItem[];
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
} | null;
