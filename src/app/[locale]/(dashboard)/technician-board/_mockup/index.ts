import type { Technician } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const technicians: Technician[] = [
  {
    id: "t1",
    name: "Kỹ thuật Minh",
    phone: "0911000001",
    specialties: ["Điện", "Internet"],
    issues: [
      {
        id: "2",
        title: "Vòi nước chảy nhỏ giọt",
        room: "B205",
        priority: "medium",
        status: "assigned",
      },
      {
        id: "4",
        title: "Bóng đèn hành lang hỏng",
        room: "C3xx",
        priority: "low",
        status: "in_progress",
      },
    ],
  },
  {
    id: "t2",
    name: "Kỹ thuật Hùng",
    phone: "0911000002",
    specialties: ["Điện", "Kết cấu"],
    issues: [
      {
        id: "3",
        title: "Ổ điện phòng bị cháy",
        room: "B104",
        priority: "critical",
        status: "in_progress",
      },
      {
        id: "5",
        title: "Wifi phòng ngủ yếu",
        room: "A203",
        priority: "medium",
        status: "pending_parts",
      },
    ],
  },
  {
    id: "t3",
    name: "Kỹ thuật Lan",
    phone: "0911000003",
    specialties: ["Nước", "Vệ sinh"],
    issues: [],
  },
];

// Labels live in the `operations` catalog and are resolved with t(labelKey) at render.
export const priorityConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  critical: { labelKey: "issues.priorityFull.critical", variant: "danger" },
  high: { labelKey: "issues.priorityFull.high", variant: "warning" },
  medium: { labelKey: "issues.priorityFull.medium", variant: "info" },
  low: { labelKey: "issues.priorityFull.low", variant: "default" },
};

export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  assigned: { labelKey: "issues.status.assigned", variant: "warning" },
  in_progress: { labelKey: "issues.status.in_progress", variant: "info" },
  pending_parts: { labelKey: "issues.status.pending_parts", variant: "secondary" },
};
