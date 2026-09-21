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

export const priorityConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  critical: { label: "Khẩn cấp", variant: "danger" },
  high: { label: "Cao", variant: "warning" },
  medium: { label: "TB", variant: "info" },
  low: { label: "Thấp", variant: "default" },
};

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "info" },
  pending_parts: { label: "Chờ vật tư", variant: "secondary" },
};
