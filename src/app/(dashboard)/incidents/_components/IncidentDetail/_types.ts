import type { IncidentDetail } from "@/api/models/incidentDetail";
import type { BadgeVariant } from "@/components/ui/badge";

export interface IncidentDetailProps {
  incidentId: string;
}

export type IncidentDetailData = NonNullable<IncidentDetail>;

export const STATUS_CONFIG: Record<string, { label: string; variant: BadgeVariant }> = {
  new: { label: "Mới", variant: "info" },
  in_progress: { label: "Đang xử lý", variant: "warning" },
  resolved: { label: "Đã giải quyết", variant: "success" },
  closed: { label: "Đã đóng", variant: "default" },
  cancelled: { label: "Đã hủy", variant: "danger" },
};

export const PRIORITY_CONFIG: Record<string, { label: string; variant: BadgeVariant }> = {
  low: { label: "Thấp", variant: "default" },
  medium: { label: "Trung bình", variant: "info" },
  high: { label: "Cao", variant: "warning" },
  urgent: { label: "Khẩn cấp", variant: "danger" },
};
