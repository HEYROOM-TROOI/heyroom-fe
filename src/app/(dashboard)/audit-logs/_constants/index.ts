import type { BadgeVariant } from "@/components/ui/badge";
import { AuditLogItemSeverity } from "@/api/models";

// ─── Action Config ──────────────────────────────────────────────────────────────

export const ACTION_CONFIG: Record<string, { label: string; variant: BadgeVariant }> = {
  // CRUD actions
  CREATE: { label: "Tạo mới", variant: "success" },
  UPDATE: { label: "Cập nhật", variant: "info" },
  DELETE: { label: "Xóa", variant: "danger" },
  READ: { label: "Xem", variant: "default" },

  // Auth actions
  LOGIN: { label: "Đăng nhập", variant: "default" },
  LOGOUT: { label: "Đăng xuất", variant: "default" },
  PASSWORD_CHANGE: { label: "Đổi mật khẩu", variant: "warning" },
  PASSWORD_RESET: { label: "Đặt lại mật khẩu", variant: "warning" },
  REFRESH_TOKEN: { label: "Làm mới token", variant: "default" },

  // Assignment / workflow
  ASSIGN: { label: "Phân công", variant: "warning" },
  APPROVE: { label: "Phê duyệt", variant: "success" },
  REJECT: { label: "Từ chối", variant: "danger" },
  COMPLETE: { label: "Hoàn thành", variant: "success" },
  CANCEL: { label: "Hủy", variant: "danger" },

  // Notifications
  SEND: { label: "Gửi", variant: "info" },
  BROADCAST: { label: "Phát sóng", variant: "info" },

  // Import/Export
  IMPORT: { label: "Nhập", variant: "info" },
  EXPORT: { label: "Xuất", variant: "info" },

  // Sync
  SYNC: { label: "Đồng bộ", variant: "warning" },
  SYNC_SUCCESS: { label: "Đồng bộ thành công", variant: "success" },
  SYNC_FAILED: { label: "Đồng bộ thất bại", variant: "danger" },

  // System
  CREATE_RESIDENT: { label: "Tạo cư dân", variant: "success" },
  UPDATE_RESIDENT: { label: "Cập nhật cư dân", variant: "info" },
  DELETE_RESIDENT: { label: "Xóa cư dân", variant: "danger" },
  CREATE_INCIDENT: { label: "Tạo sự cố", variant: "success" },
  UPDATE_INCIDENT: { label: "Cập nhật sự cố", variant: "info" },
  RESOLVE_INCIDENT: { label: "Giải quyết sự cố", variant: "success" },
  CREATE_INVOICE: { label: "Tạo hóa đơn", variant: "success" },
  UPDATE_INVOICE: { label: "Cập nhật hóa đơn", variant: "info" },
  PAYMENT_RECEIVED: { label: "Thanh toán", variant: "success" },
  CREATE_PAYMENT: { label: "Tạo thanh toán", variant: "success" },
  UPDATE_PAYMENT: { label: "Cập nhật thanh toán", variant: "info" },
  CREATE_POST: { label: "Tạo bài đăng", variant: "success" },
  UPDATE_POST: { label: "Cập nhật bài đăng", variant: "info" },
  DELETE_POST: { label: "Xóa bài đăng", variant: "danger" },
  CREATE_ACCOUNT: { label: "Tạo tài khoản", variant: "success" },
  UPDATE_ACCOUNT: { label: "Cập nhật tài khoản", variant: "info" },
  DELETE_ACCOUNT: { label: "Xóa tài khoản", variant: "danger" },
  CREATE_BUILDING: { label: "Tạo tòa nhà", variant: "success" },
  UPDATE_BUILDING: { label: "Cập nhật tòa nhà", variant: "info" },
  DELETE_BUILDING: { label: "Xóa tòa nhà", variant: "danger" },
  CREATE_APARTMENT: { label: "Tạo căn hộ", variant: "success" },
  UPDATE_APARTMENT: { label: "Cập nhật căn hộ", variant: "info" },
  DELETE_APARTMENT: { label: "Xóa căn hộ", variant: "danger" },
  CREATE_ROOM: { label: "Tạo phòng", variant: "success" },
  UPDATE_ROOM: { label: "Cập nhật phòng", variant: "info" },
  DELETE_ROOM: { label: "Xóa phòng", variant: "danger" },
  CREATE_CONTRACT: { label: "Tạo hợp đồng", variant: "success" },
  UPDATE_CONTRACT: { label: "Cập nhật hợp đồng", variant: "info" },
  TERMINATE_CONTRACT: { label: "Chấm dứt hợp đồng", variant: "danger" },
};

export function getActionConfig(action: string) {
  return (
    ACTION_CONFIG[action] ?? {
      label: action.replace(/_/g, " "),
      variant: "default" as BadgeVariant,
    }
  );
}

// ─── Severity Config ──────────────────────────────────────────────────────────

export const SEVERITY_CONFIG: Record<
  AuditLogItemSeverity,
  { label: string; variant: BadgeVariant }
> = {
  [AuditLogItemSeverity.LOW]: { label: "Thấp", variant: "default" },
  [AuditLogItemSeverity.MEDIUM]: { label: "Trung bình", variant: "warning" },
  [AuditLogItemSeverity.HIGH]: { label: "Cao", variant: "danger" },
  [AuditLogItemSeverity.CRITICAL]: { label: "Nghiêm trọng", variant: "danger" },
};

export function getSeverityConfig(severity: AuditLogItemSeverity) {
  return (
    SEVERITY_CONFIG[severity] ?? {
      label: severity,
      variant: "default" as BadgeVariant,
    }
  );
}

// ─── Module Config ────────────────────────────────────────────────────────────

export const MODULE_CONFIG: Record<string, { label: string; icon?: string }> = {
  // Core modules
  AUTH: { label: "Xác thực", icon: "key" },
  CRM: { label: "CRM", icon: "users" },
  RESIDENT: { label: "Cư dân", icon: "user" },
  TENANT: { label: "Cư dân", icon: "user" },

  // Building management
  BUILDING: { label: "Tòa nhà", icon: "building" },
  APARTMENT: { label: "Căn hộ", icon: "home" },
  ROOM: { label: "Phòng", icon: "door" },
  BED: { label: "Giường", icon: "bed" },

  // Financial
  INVOICE: { label: "Hóa đơn", icon: "file-text" },
  PAYMENT: { label: "Thanh toán", icon: "credit-card" },
  BILL: { label: "Hóa đơn", icon: "receipt" },
  CONTRACT: { label: "Hợp đồng", icon: "file-signature" },

  // Operations
  INCIDENT: { label: "Sự cố", icon: "alert-triangle" },
  NOTIFICATION: { label: "Thông báo", icon: "bell" },
  POST: { label: "Bài đăng", icon: "file-text" },
  MESSAGE: { label: "Tin nhắn", icon: "message-square" },

  // System
  ACCOUNT: { label: "Tài khoản", icon: "user-cog" },
  USER: { label: "Người dùng", icon: "user" },
  SETTINGS: { label: "Cài đặt", icon: "settings" },
  SYSTEM: { label: "Hệ thống", icon: "monitor" },
  AUDIT: { label: "Kiểm toán", icon: "shield" },

  // Utilities
  BATCH: { label: "Xử lý hàng loạt", icon: "layers" },
  EXPORT: { label: "Xuất dữ liệu", icon: "download" },
  IMPORT: { label: "Nhập dữ liệu", icon: "upload" },
};

export function getModuleConfig(module: string) {
  return MODULE_CONFIG[module] ?? { label: module, icon: undefined };
}

// ─── Filter Options ──────────────────────────────────────────────────────────

export const ACTION_OPTIONS = [
  { value: "", label: "Tất cả hành động" },
  { value: "CREATE", label: "Tạo mới" },
  { value: "UPDATE", label: "Cập nhật" },
  { value: "DELETE", label: "Xóa" },
  { value: "ASSIGN", label: "Phân công" },
  { value: "APPROVE", label: "Phê duyệt" },
  { value: "REJECT", label: "Từ chối" },
  { value: "SEND", label: "Gửi" },
  { value: "LOGIN", label: "Đăng nhập" },
  { value: "LOGOUT", label: "Đăng xuất" },
];

export const SEVERITY_OPTIONS = [
  { value: "", label: "Tất cả mức độ" },
  { value: AuditLogItemSeverity.LOW, label: "Thấp" },
  { value: AuditLogItemSeverity.MEDIUM, label: "Trung bình" },
  { value: AuditLogItemSeverity.HIGH, label: "Cao" },
  { value: AuditLogItemSeverity.CRITICAL, label: "Nghiêm trọng" },
];

export const MODULE_OPTIONS = [
  { value: "", label: "Tất cả module" },
  { value: "AUTH", label: "Xác thực" },
  { value: "CRM", label: "CRM" },
  { value: "RESIDENT", label: "Cư dân" },
  { value: "TENANT", label: "Cư dân" },
  { value: "BUILDING", label: "Tòa nhà" },
  { value: "APARTMENT", label: "Căn hộ" },
  { value: "ROOM", label: "Phòng" },
  { value: "INVOICE", label: "Hóa đơn" },
  { value: "PAYMENT", label: "Thanh toán" },
  { value: "INCIDENT", label: "Sự cố" },
  { value: "NOTIFICATION", label: "Thông báo" },
  { value: "POST", label: "Bài đăng" },
  { value: "ACCOUNT", label: "Tài khoản" },
  { value: "CONTRACT", label: "Hợp đồng" },
];
