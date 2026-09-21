export type NotificationTarget = "all" | "building" | "apartment" | "tenant";

export type NotificationChannel = "push" | "email" | "sms" | "in_app";

export interface Notification {
  id: string;
  title: string;
  body: string;
  target: NotificationTarget;
  targetIds?: string[];
  channels: NotificationChannel[];
  scheduledAt?: string;
  sentAt?: string;
  sentCount?: number;
  failedCount?: number;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}
