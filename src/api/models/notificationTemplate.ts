/* eslint-disable */
import type { NotificationTemplateStatus } from './notificationTemplateStatus';

export interface NotificationTemplate {
  id: string;
  code: string;
  name: string;
  type: string;
  channel: string;
  /** @nullable */
  subject: string | null;
  content: string;
  variables: string[];
  status: NotificationTemplateStatus;
  /** @nullable */
  description: string | null;
  created_at: string;
  updated_at: string;
}
