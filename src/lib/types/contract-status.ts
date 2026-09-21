import type { BadgeVariant } from "@/components/ui/badge";

export interface ContractStatusConfigItem {
  label: string;
  variant: BadgeVariant;
}

export type ContractStatus =
  | "draft"
  | "active"
  | "expired"
  | "cancelled"
  | "terminated"
  | "pending";

export const CONTRACT_STATUS_CONFIG: Record<ContractStatus, ContractStatusConfigItem> = {
  draft: { label: "Bản nháp", variant: "default" },
  active: { label: "Đang hiệu lực", variant: "success" },
  expired: { label: "Đã hết hạn", variant: "secondary" },
  cancelled: { label: "Đã hủy", variant: "danger" },
  terminated: { label: "Đã chấm dứt", variant: "danger" },
  pending: { label: "Chờ xét duyệt", variant: "warning" },
};

export const CONTRACT_STATUS_OPTIONS: { value: ContractStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "draft", label: "Bản nháp" },
  { value: "active", label: "Đang hiệu lực" },
  { value: "expired", label: "Đã hết hạn" },
  { value: "cancelled", label: "Đã hủy" },
  { value: "terminated", label: "Đã chấm dứt" },
  { value: "pending", label: "Chờ xét duyệt" },
];

export function getContractStatusLabel(status: string): string {
  return CONTRACT_STATUS_CONFIG[status as ContractStatus]?.label || status;
}

export function getContractStatusVariant(status: string): BadgeVariant {
  return CONTRACT_STATUS_CONFIG[status as ContractStatus]?.variant || "default";
}
