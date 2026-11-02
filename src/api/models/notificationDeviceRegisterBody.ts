/* eslint-disable */
import type { NotificationDeviceRegisterBodyPlatform } from './notificationDeviceRegisterBodyPlatform';
import type { NotificationDeviceRegisterBodyDeviceInfo } from './notificationDeviceRegisterBodyDeviceInfo';

export interface NotificationDeviceRegisterBody {
  platform: NotificationDeviceRegisterBodyPlatform;
  /**
   * @minLength 1
   * @maxLength 255
   */
  device_id: string;
  /** @maxLength 255 */
  device_name?: string;
  /**
   * @minLength 1
   * @maxLength 255
   */
  one_signal_subscription_id?: string;
  device_info?: NotificationDeviceRegisterBodyDeviceInfo;
}
