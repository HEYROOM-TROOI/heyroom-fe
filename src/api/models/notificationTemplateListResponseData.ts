/* eslint-disable */
import type { NotificationTemplate } from './notificationTemplate';

/**
 * @nullable
 */
export type NotificationTemplateListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: NotificationTemplate[];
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
