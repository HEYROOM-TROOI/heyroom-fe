/* eslint-disable */
import type { NotificationDevicePlatform } from './notificationDevicePlatform';

export interface NotificationDevice {
  id: string;
  platform: NotificationDevicePlatform;
  device_id: string;
  /** @nullable */
  device_name: string | null;
  /** @nullable */
  one_signal_subscription_id: string | null;
  is_active: boolean;
  /** @nullable */
  last_used_at: string | null;
  created_at: string;
}
