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

// Labels live in the `operations` catalog (issues.status / issues.priority)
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
  critical: { labelKey: "issues.priority.critical", variant: "danger" },
  high: { labelKey: "issues.priority.high", variant: "warning" },
  medium: { labelKey: "issues.priority.medium", variant: "info" },
  low: { labelKey: "issues.priority.low", variant: "default" },
};

// Values are `operations` catalog keys (issues.category.*) resolved with t() at render.
export const categoryLabel: Record<string, string> = {
  electrical: "issues.category.electrical",
  plumbing: "issues.category.plumbing",
  structural: "issues.category.structural",
  appliance: "issues.category.appliance",
  internet: "issues.category.internet",
  cleaning: "issues.category.cleaning",
  security: "issues.category.security",
  other: "issues.category.other",
};

export const statusOptions: { value: string; labelKey: string }[] = [
  { value: "", labelKey: "issues.list.allStatuses" },
  { value: "open", labelKey: "issues.status.open" },
  { value: "assigned", labelKey: "issues.status.assigned" },
  { value: "in_progress", labelKey: "issues.status.in_progress" },
  { value: "pending_parts", labelKey: "issues.status.pending_parts" },
  { value: "resolved", labelKey: "issues.status.resolved" },
];

export const priorityOptions: { value: string; labelKey: string }[] = [
  { value: "", labelKey: "issues.list.allPriorities" },
  { value: "critical", labelKey: "issues.priorityFull.critical" },
  { value: "high", labelKey: "issues.priorityFull.high" },
  { value: "medium", labelKey: "issues.priorityFull.medium" },
  { value: "low", labelKey: "issues.priorityFull.low" },
];
