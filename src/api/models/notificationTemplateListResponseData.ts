/* eslint-disable */
import type { NotificationTemplate } from './notificationTemplate';

/**
 * @nullable
 */
export type NotificationTemplateListResponseData = {
  count: number;
  rows: NotificationTemplate[];
  page: number;
  pageSize: number;
} | null;
