export type NotificationHistoryStatus = "sent" | "scheduled" | "failed";

export interface NotificationHistoryItem {
  id: string;
  title: string;
  target: string;
  channels: string[];
  sent: number;
  read: number;
  failed: number;
  sentAt: string;
  status: NotificationHistoryStatus;
}
