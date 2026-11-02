/* eslint-disable */
import type { NotificationPlatformPreviewResponseDataByRole } from './notificationPlatformPreviewResponseDataByRole';

/**
 * @nullable
 */
export type NotificationPlatformPreviewResponseData = {
  /** @minimum 0 */
  total: number;
  by_role: NotificationPlatformPreviewResponseDataByRole;
} | null;
