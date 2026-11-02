/* eslint-disable */
import type { NotificationTemplateBodyType } from './notificationTemplateBodyType';
import type { NotificationTemplateBodyChannel } from './notificationTemplateBodyChannel';
import type { NotificationTemplateBodyStatus } from './notificationTemplateBodyStatus';

export interface NotificationTemplateBody {
  /**
   * @minLength 3
   * @maxLength 80
   */
  code: string;
  /**
   * @minLength 1
   * @maxLength 255
   */
  name: string;
  type: NotificationTemplateBodyType;
  channel: NotificationTemplateBodyChannel;
  /** @maxLength 500 */
  subject?: string;
  /**
   * @minLength 1
   * @maxLength 10000
   */
  content: string;
  /** @maxItems 30 */
  variables?: string[];
  status?: NotificationTemplateBodyStatus;
  /** @maxLength 2000 */
  description?: string;
}
