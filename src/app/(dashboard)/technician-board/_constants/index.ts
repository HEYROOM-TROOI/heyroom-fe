import type { BadgeVariant } from "@/components/ui/badge";

export const priorityConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  urgent: { label: "Khẩn cấp", variant: "danger" },
  high: { label: "Cao", variant: "warning" },
  medium: { label: "TB", variant: "info" },
  low: { label: "Thấp", variant: "default" },
};

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  new: { label: "Mới", variant: "info" },
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "info" },
  pending_material: { label: "Chờ vật tư", variant: "secondary" },
  completed: { label: "Hoàn thành", variant: "success" },
  cancelled: { label: "Đã hủy", variant: "default" },
  on_hold: { label: "Tạm hoãn", variant: "info" },
};
