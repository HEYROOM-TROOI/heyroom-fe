/* eslint-disable */

export interface NotificationInboxItem {
  id: string;
  message_id: string;
  title: string;
  /** @nullable */
  body: string | null;
  type: string;
  channel: string;
  /** @nullable */
  deep_link: string | null;
  /** @nullable */
  read_at: string | null;
  created_at: string;
}
