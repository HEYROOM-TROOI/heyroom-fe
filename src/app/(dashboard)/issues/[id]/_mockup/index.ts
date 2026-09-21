import type { IssueDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockIssue: IssueDetail = {
  id: "1",
  title: "Điều hòa phòng A101 không mát",
  description:
    "Điều hòa trong phòng ngủ bật cả đêm nhưng không mát, nhiệt độ đặt 20°C nhưng phòng vẫn nóng. Đã thử tắt bật lại nhiều lần nhưng không hiệu quả.",
  category: "electrical",
  priority: "high",
  status: "assigned",
  room: "A101",
  building: "Tòa A",
  floor: "Tầng 1",
  reporter: { id: "1", name: "Nguyễn Văn An", phone: "0901234567" },
  assignee: { id: "t1", name: "Kỹ thuật Minh", phone: "0911000001" },
  images: [],
  createdAt: "2025-04-22T09:30:00",
  updatedAt: "2025-04-22T10:15:00",
  timeline: [
    {
      id: "1",
      action: "Tạo sự cố",
      actor: "Nguyễn Văn An",
      note: "",
      time: "2025-04-22T09:30:00",
    },
    {
      id: "2",
      action: "Xác nhận sự cố",
      actor: "Admin",
      note: "Đã tiếp nhận và xác nhận",
      time: "2025-04-22T09:45:00",
    },
    {
      id: "3",
      action: "Phân công xử lý",
      actor: "Admin",
      note: "Giao cho Kỹ thuật Minh",
      time: "2025-04-22T10:15:00",
    },
  ],
};

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  open: { label: "Mới", variant: "danger" },
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "info" },
  pending_parts: { label: "Chờ vật tư", variant: "secondary" },
  resolved: { label: "Đã xử lý", variant: "success" },
  closed: { label: "Đã đóng", variant: "default" },
};

export const priorityConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  critical: { label: "Khẩn cấp", variant: "danger" },
  high: { label: "Cao", variant: "warning" },
  medium: { label: "Trung bình", variant: "info" },
  low: { label: "Thấp", variant: "default" },
};

export const categoryLabel: Record<string, string> = {
  electrical: "Điện",
  plumbing: "Nước",
  structural: "Kết cấu",
  appliance: "Thiết bị",
  internet: "Internet",
};

export const nextStatusOptions = [
  { value: "in_progress", label: "Bắt đầu xử lý" },
  { value: "pending_parts", label: "Chờ vật tư" },
  { value: "resolved", label: "Đã xử lý xong" },
  { value: "closed", label: "Đóng sự cố" },
];
