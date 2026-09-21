import type { Issue } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockIssues: Issue[] = [
  {
    id: "1",
    title: "Điều hòa không mát",
    category: "electrical",
    priority: "high",
    status: "open",
    room: "A101",
    building: "Tòa A",
    reporter: "Nguyễn Văn An",
    assignee: null,
    createdAt: "2025-04-22T09:30:00",
  },
  {
    id: "2",
    title: "Vòi nước chảy nhỏ giọt",
    category: "plumbing",
    priority: "medium",
    status: "assigned",
    room: "B205",
    building: "Tòa B",
    reporter: "Trần Thị Bình",
    assignee: "Kỹ thuật Minh",
    createdAt: "2025-04-22T07:15:00",
  },
  {
    id: "3",
    title: "Ổ điện phòng bị cháy",
    category: "electrical",
    priority: "critical",
    status: "in_progress",
    room: "B104",
    building: "Tòa B",
    reporter: "Lê Văn Cường",
    assignee: "Kỹ thuật Hùng",
    createdAt: "2025-04-21T20:00:00",
  },
  {
    id: "4",
    title: "Bóng đèn hành lang hỏng",
    category: "electrical",
    priority: "low",
    status: "resolved",
    room: "C3xx",
    building: "Tòa C",
    reporter: "Phạm Thị Dung",
    assignee: "Kỹ thuật Minh",
    createdAt: "2025-04-20T14:00:00",
  },
  {
    id: "5",
    title: "Wifi phòng ngủ yếu",
    category: "internet",
    priority: "medium",
    status: "pending_parts",
    room: "A203",
    building: "Tòa A",
    reporter: "Vũ Thị Em",
    assignee: "Kỹ thuật Hùng",
    createdAt: "2025-04-19T11:00:00",
  },
];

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
  medium: { label: "TB", variant: "info" },
  low: { label: "Thấp", variant: "default" },
};

export const categoryLabel: Record<string, string> = {
  electrical: "Điện",
  plumbing: "Nước",
  structural: "Kết cấu",
  appliance: "Thiết bị",
  internet: "Internet",
  cleaning: "Vệ sinh",
  security: "An ninh",
  other: "Khác",
};

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "open", label: "Mới" },
  { value: "assigned", label: "Đã giao" },
  { value: "in_progress", label: "Đang xử lý" },
  { value: "pending_parts", label: "Chờ vật tư" },
  { value: "resolved", label: "Đã xử lý" },
];

export const priorityOptions = [
  { value: "", label: "Tất cả mức độ" },
  { value: "critical", label: "Khẩn cấp" },
  { value: "high", label: "Cao" },
  { value: "medium", label: "Trung bình" },
  { value: "low", label: "Thấp" },
];
