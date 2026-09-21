import type { NotificationHistoryItem } from "../_types";

export const mockHistory: NotificationHistoryItem[] = [
  {
    id: "1",
    title: "Nhắc thanh toán hóa đơn tháng 4",
    target: "Tất cả cư dân",
    channels: ["push", "in_app"],
    sent: 142,
    read: 98,
    failed: 0,
    sentAt: "2025-04-22 08:00",
    status: "sent",
  },
  {
    id: "2",
    title: "Thông báo mất nước tầng 2-5",
    target: "Tòa A",
    channels: ["push"],
    sent: 47,
    read: 45,
    failed: 2,
    sentAt: "2025-04-21 14:30",
    status: "sent",
  },
  {
    id: "3",
    title: "Thông báo lịch vệ sinh",
    target: "Tất cả cư dân",
    channels: ["push", "email"],
    sent: 0,
    read: 0,
    failed: 0,
    sentAt: "2025-04-25 09:00",
    status: "scheduled",
  },
];

export const channelLabel: Record<string, string> = {
  push: "Push",
  email: "Email",
  in_app: "In-App",
  sms: "SMS",
};

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "sent", label: "Đã gửi" },
  { value: "scheduled", label: "Đang lên lịch" },
  { value: "failed", label: "Lỗi" },
];
