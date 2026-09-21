/* eslint-disable */
import type { NotificationTemplateUpdateBodyType } from './notificationTemplateUpdateBodyType';
import type { NotificationTemplateUpdateBodyChannel } from './notificationTemplateUpdateBodyChannel';
import type { NotificationTemplateUpdateBodyStatus } from './notificationTemplateUpdateBodyStatus';

export interface NotificationTemplateUpdateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  name?: string;
  type?: NotificationTemplateUpdateBodyType;
  channel?: NotificationTemplateUpdateBodyChannel;
  /** @minLength 1 */
  content?: string;
  /**
   * @maxLength 500
   * @nullable
   */
  subject?: string | null;
  /** @nullable */
  description?: string | null;
  /** @nullable */
  variables?: string[] | null;
  status?: NotificationTemplateUpdateBodyStatus;
}
