import type { BadgeVariant } from "@/components/ui/badge";

/**
 * Contract status display config. Labels live in the `contracts` namespace
 * (`contracts.status.<key>`) and are resolved with t() at render time so the
 * displayed language follows the URL locale (FE-I18N-01 §4.6 — enum values
 * stay stable API data).
 */
export interface ContractStatusConfigItem {
  labelKey: string;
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
  draft: { labelKey: "status.draft", variant: "default" },
  active: { labelKey: "status.active", variant: "success" },
  expired: { labelKey: "status.expired", variant: "secondary" },
  cancelled: { labelKey: "status.cancelled", variant: "danger" },
  terminated: { labelKey: "status.terminated", variant: "danger" },
  pending: { labelKey: "status.pending", variant: "warning" },
};

export const CONTRACT_STATUS_VALUES: (ContractStatus | "")[] = [
  "",
  "draft",
  "active",
  "expired",
  "cancelled",
  "terminated",
  "pending",
];

export function getContractStatusLabel(status: string, t: (key: string) => string): string {
  const config = CONTRACT_STATUS_CONFIG[status as ContractStatus];
  return config ? t(config.labelKey) : status;
}

export function getContractStatusVariant(status: string): BadgeVariant {
  return CONTRACT_STATUS_CONFIG[status as ContractStatus]?.variant || "default";
}
