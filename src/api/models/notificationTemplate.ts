/* eslint-disable */
import type { NotificationTemplateType } from './notificationTemplateType';
import type { NotificationTemplateChannel } from './notificationTemplateChannel';
import type { NotificationTemplateStatus } from './notificationTemplateStatus';

export interface NotificationTemplate {
  id: string;
  code: string;
  name: string;
  type: NotificationTemplateType;
  channel: NotificationTemplateChannel;
  content: string;
  /** @nullable */
  subject: string | null;
  /** @nullable */
  description: string | null;
  /** @nullable */
  variables: string[] | null;
  status: NotificationTemplateStatus;
  /** @nullable */
  created_by: string | null;
  /** @nullable */
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}
