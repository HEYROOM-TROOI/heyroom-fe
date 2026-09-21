/* eslint-disable */
import type { NotificationTemplateCreateBodyType } from './notificationTemplateCreateBodyType';
import type { NotificationTemplateCreateBodyChannel } from './notificationTemplateCreateBodyChannel';
import type { NotificationTemplateCreateBodyStatus } from './notificationTemplateCreateBodyStatus';

export interface NotificationTemplateCreateBody {
  /**
   * @minLength 3
   * @maxLength 50
   */
  code?: string;
  /**
   * @minLength 1
   * @maxLength 255
   */
  name: string;
  type: NotificationTemplateCreateBodyType;
  channel: NotificationTemplateCreateBodyChannel;
  /** @minLength 1 */
  content: string;
  /** @maxLength 500 */
  subject?: string;
  description?: string;
  variables?: string[];
  status?: NotificationTemplateCreateBodyStatus;
}
