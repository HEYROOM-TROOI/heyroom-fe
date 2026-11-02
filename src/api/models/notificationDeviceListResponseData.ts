/* eslint-disable */
import type { NotificationDevice } from './notificationDevice';

/**
 * @nullable
 */
export type NotificationDeviceListResponseData = {
  /** @minimum 0 */
  count: number;
  devices: NotificationDevice[];
} | null;
