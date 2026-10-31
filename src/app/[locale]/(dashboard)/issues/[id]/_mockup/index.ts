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

// Labels live in the `operations` catalog (issues.status / issues.priorityFull)
// and are resolved with t(labelKey) at render time.
export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  open: { labelKey: "issues.status.open", variant: "danger" },
  assigned: { labelKey: "issues.status.assigned", variant: "warning" },
  in_progress: { labelKey: "issues.status.in_progress", variant: "info" },
  pending_parts: { labelKey: "issues.status.pending_parts", variant: "secondary" },
  resolved: { labelKey: "issues.status.resolved", variant: "success" },
  closed: { labelKey: "issues.status.closed", variant: "default" },
};

export const priorityConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  critical: { labelKey: "issues.priorityFull.critical", variant: "danger" },
  high: { labelKey: "issues.priorityFull.high", variant: "warning" },
  medium: { labelKey: "issues.priorityFull.medium", variant: "info" },
  low: { labelKey: "issues.priorityFull.low", variant: "default" },
};

// Values are `operations` catalog keys (issues.category.*) resolved with t() at render.
export const categoryLabel: Record<string, string> = {
  electrical: "issues.category.electrical",
  plumbing: "issues.category.plumbing",
  structural: "issues.category.structural",
  appliance: "issues.category.appliance",
  internet: "issues.category.internet",
};

export const nextStatusOptions: { value: string; labelKey: string }[] = [
  { value: "in_progress", labelKey: "issues.nextStatus.in_progress" },
  { value: "pending_parts", labelKey: "issues.nextStatus.pending_parts" },
  { value: "resolved", labelKey: "issues.nextStatus.resolved" },
  { value: "closed", labelKey: "issues.nextStatus.closed" },
];
