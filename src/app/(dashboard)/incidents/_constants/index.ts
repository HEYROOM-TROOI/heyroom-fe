import type { IncidentPriorityConfig, IncidentStatusConfig } from "../_types";

export const INCIDENT_STATUS_CONFIG: IncidentStatusConfig = {
  new: { label: "Mới", variant: "info" },
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "secondary" },
  pending_material: { label: "Chờ vật liệu", variant: "secondary" },
  completed: { label: "Hoàn thành", variant: "success" },
  cancelled: { label: "Đã hủy", variant: "default" },
  on_hold: { label: "Tạm dừng", variant: "default" },
};

export const INCIDENT_DETAIL_STATUS_CONFIG: IncidentStatusConfig = {
  new: { label: "Mới báo cáo", variant: "info" },
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "secondary" },
  pending_material: { label: "Chờ vật liệu", variant: "secondary" },
  completed: { label: "Hoàn thành", variant: "success" },
  cancelled: { label: "Đã hủy", variant: "default" },
  on_hold: { label: "Tạm dừng", variant: "default" },
};

export const INCIDENT_PRIORITY_CONFIG: IncidentPriorityConfig = {
  low: { label: "Thấp", variant: "success" },
  medium: { label: "Trung bình", variant: "warning" },
  high: { label: "Cao", variant: "danger" },
  urgent: { label: "Khẩn cấp", variant: "danger" },
};

export const INCIDENT_BASE_SYNC_STATUS_CONFIG: IncidentStatusConfig = {
  synced: { label: "Đã đồng bộ", variant: "success" },
  pending: { label: "Chờ đồng bộ", variant: "warning" },
  processing: { label: "Đang xử lý", variant: "secondary" },
  failed: { label: "Lỗi đồng bộ", variant: "danger" },
  unknown: { label: "Không xác định", variant: "default" },
  not_requested: { label: "Chưa yêu cầu", variant: "default" },
};

export const INCIDENT_ACTIVE_STATUS = ["assigned", "in_progress", "pending_material"];
