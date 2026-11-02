/* eslint-disable */
import type { NotificationCreateBodyType } from './notificationCreateBodyType';
import type { NotificationCreateBodyChannelsItem } from './notificationCreateBodyChannelsItem';
import type { NotificationAudience } from './notificationAudience';
import type { NotificationCreateBodyPriority } from './notificationCreateBodyPriority';

export interface NotificationCreateBody {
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
  type: NotificationCreateBodyType;
  /**
   * @minItems 1
   * @maxItems 2
   */
  channels: NotificationCreateBodyChannelsItem[];
  audience: NotificationAudience;
  scheduled_at?: string;
  priority?: NotificationCreateBodyPriority;
  /** @maxLength 255 */
  deep_link?: string;
  template_id?: string;
  /**
   * @minLength 8
   * @maxLength 255
   */
  external_key?: string;
}
