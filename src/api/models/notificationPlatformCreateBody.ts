/* eslint-disable */
import type { NotificationPlatformCreateBodyType } from './notificationPlatformCreateBodyType';
import type { NotificationPlatformCreateBodyChannelsItem } from './notificationPlatformCreateBodyChannelsItem';
import type { NotificationPlatformCreateBodyRolesItem } from './notificationPlatformCreateBodyRolesItem';
import type { NotificationPlatformCreateBodyPriority } from './notificationPlatformCreateBodyPriority';

export interface NotificationPlatformCreateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  title: string;
  /**
   * @minLength 1
   * @maxLength 5000
   */
  body: string;
  type: NotificationPlatformCreateBodyType;
  /**
   * @minItems 1
   * @maxItems 2
   */
  channels: NotificationPlatformCreateBodyChannelsItem[];
  /**
   * @minItems 1
   * @maxItems 4
   */
  roles: NotificationPlatformCreateBodyRolesItem[];
  scheduled_at?: string;
  priority?: NotificationPlatformCreateBodyPriority;
  /** @maxLength 255 */
  deep_link?: string;
  /**
   * @minLength 8
   * @maxLength 255
   */
  external_key?: string;
}
