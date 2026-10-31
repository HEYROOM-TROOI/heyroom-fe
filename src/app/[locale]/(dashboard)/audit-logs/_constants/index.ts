import type { BadgeVariant } from "@/components/ui/badge";
import { AuditLogItemSeverity } from "@/api/models";

// ─── Action Config ──────────────────────────────────────────────────────────────
// Labels are i18n keys under the `content` namespace (auditLogs.actionNames.*),
// resolved with t() at render time. Unknown actions fall back to the raw value.

export const ACTION_CONFIG: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  // CRUD actions
  CREATE: { labelKey: "auditLogs.actionNames.CREATE", variant: "success" },
  UPDATE: { labelKey: "auditLogs.actionNames.UPDATE", variant: "info" },
  DELETE: { labelKey: "auditLogs.actionNames.DELETE", variant: "danger" },
  READ: { labelKey: "auditLogs.actionNames.READ", variant: "default" },

  // Auth actions
  LOGIN: { labelKey: "auditLogs.actionNames.LOGIN", variant: "default" },
  LOGOUT: { labelKey: "auditLogs.actionNames.LOGOUT", variant: "default" },
  PASSWORD_CHANGE: { labelKey: "auditLogs.actionNames.PASSWORD_CHANGE", variant: "warning" },
  PASSWORD_RESET: { labelKey: "auditLogs.actionNames.PASSWORD_RESET", variant: "warning" },
  REFRESH_TOKEN: { labelKey: "auditLogs.actionNames.REFRESH_TOKEN", variant: "default" },

  // Assignment / workflow
  ASSIGN: { labelKey: "auditLogs.actionNames.ASSIGN", variant: "warning" },
  APPROVE: { labelKey: "auditLogs.actionNames.APPROVE", variant: "success" },
  REJECT: { labelKey: "auditLogs.actionNames.REJECT", variant: "danger" },
  COMPLETE: { labelKey: "auditLogs.actionNames.COMPLETE", variant: "success" },
  CANCEL: { labelKey: "auditLogs.actionNames.CANCEL", variant: "danger" },

  // Notifications
  SEND: { labelKey: "auditLogs.actionNames.SEND", variant: "info" },
  BROADCAST: { labelKey: "auditLogs.actionNames.BROADCAST", variant: "info" },

  // Import/Export
  IMPORT: { labelKey: "auditLogs.actionNames.IMPORT", variant: "info" },
  EXPORT: { labelKey: "auditLogs.actionNames.EXPORT", variant: "info" },

  // Sync
  SYNC: { labelKey: "auditLogs.actionNames.SYNC", variant: "warning" },
  SYNC_SUCCESS: { labelKey: "auditLogs.actionNames.SYNC_SUCCESS", variant: "success" },
  SYNC_FAILED: { labelKey: "auditLogs.actionNames.SYNC_FAILED", variant: "danger" },

  // System
  CREATE_RESIDENT: { labelKey: "auditLogs.actionNames.CREATE_RESIDENT", variant: "success" },
  UPDATE_RESIDENT: { labelKey: "auditLogs.actionNames.UPDATE_RESIDENT", variant: "info" },
  DELETE_RESIDENT: { labelKey: "auditLogs.actionNames.DELETE_RESIDENT", variant: "danger" },
  CREATE_INCIDENT: { labelKey: "auditLogs.actionNames.CREATE_INCIDENT", variant: "success" },
  UPDATE_INCIDENT: { labelKey: "auditLogs.actionNames.UPDATE_INCIDENT", variant: "info" },
  RESOLVE_INCIDENT: { labelKey: "auditLogs.actionNames.RESOLVE_INCIDENT", variant: "success" },
  CREATE_INVOICE: { labelKey: "auditLogs.actionNames.CREATE_INVOICE", variant: "success" },
  UPDATE_INVOICE: { labelKey: "auditLogs.actionNames.UPDATE_INVOICE", variant: "info" },
  PAYMENT_RECEIVED: { labelKey: "auditLogs.actionNames.PAYMENT_RECEIVED", variant: "success" },
  CREATE_PAYMENT: { labelKey: "auditLogs.actionNames.CREATE_PAYMENT", variant: "success" },
  UPDATE_PAYMENT: { labelKey: "auditLogs.actionNames.UPDATE_PAYMENT", variant: "info" },
  CREATE_POST: { labelKey: "auditLogs.actionNames.CREATE_POST", variant: "success" },
  UPDATE_POST: { labelKey: "auditLogs.actionNames.UPDATE_POST", variant: "info" },
  DELETE_POST: { labelKey: "auditLogs.actionNames.DELETE_POST", variant: "danger" },
  CREATE_ACCOUNT: { labelKey: "auditLogs.actionNames.CREATE_ACCOUNT", variant: "success" },
  UPDATE_ACCOUNT: { labelKey: "auditLogs.actionNames.UPDATE_ACCOUNT", variant: "info" },
  DELETE_ACCOUNT: { labelKey: "auditLogs.actionNames.DELETE_ACCOUNT", variant: "danger" },
  CREATE_BUILDING: { labelKey: "auditLogs.actionNames.CREATE_BUILDING", variant: "success" },
  UPDATE_BUILDING: { labelKey: "auditLogs.actionNames.UPDATE_BUILDING", variant: "info" },
  DELETE_BUILDING: { labelKey: "auditLogs.actionNames.DELETE_BUILDING", variant: "danger" },
  CREATE_APARTMENT: { labelKey: "auditLogs.actionNames.CREATE_APARTMENT", variant: "success" },
  UPDATE_APARTMENT: { labelKey: "auditLogs.actionNames.UPDATE_APARTMENT", variant: "info" },
  DELETE_APARTMENT: { labelKey: "auditLogs.actionNames.DELETE_APARTMENT", variant: "danger" },
  CREATE_ROOM: { labelKey: "auditLogs.actionNames.CREATE_ROOM", variant: "success" },
  UPDATE_ROOM: { labelKey: "auditLogs.actionNames.UPDATE_ROOM", variant: "info" },
  DELETE_ROOM: { labelKey: "auditLogs.actionNames.DELETE_ROOM", variant: "danger" },
  CREATE_CONTRACT: { labelKey: "auditLogs.actionNames.CREATE_CONTRACT", variant: "success" },
  UPDATE_CONTRACT: { labelKey: "auditLogs.actionNames.UPDATE_CONTRACT", variant: "info" },
  TERMINATE_CONTRACT: {
    labelKey: "auditLogs.actionNames.TERMINATE_CONTRACT",
    variant: "danger",
  },
};

export function getActionConfig(action: string) {
  return (
    ACTION_CONFIG[action] ?? {
      labelKey: "",
      variant: "default" as BadgeVariant,
    }
  );
}

// ─── Severity Config ──────────────────────────────────────────────────────────

export const SEVERITY_CONFIG: Record<
  AuditLogItemSeverity,
  { labelKey: string; variant: BadgeVariant }
> = {
  [AuditLogItemSeverity.LOW]: { labelKey: "auditLogs.severityNames.LOW", variant: "default" },
  [AuditLogItemSeverity.MEDIUM]: {
    labelKey: "auditLogs.severityNames.MEDIUM",
    variant: "warning",
  },
  [AuditLogItemSeverity.HIGH]: { labelKey: "auditLogs.severityNames.HIGH", variant: "danger" },
  [AuditLogItemSeverity.CRITICAL]: {
    labelKey: "auditLogs.severityNames.CRITICAL",
    variant: "danger",
  },
};

export function getSeverityConfig(severity: AuditLogItemSeverity) {
  return (
    SEVERITY_CONFIG[severity] ?? {
      labelKey: "",
      variant: "default" as BadgeVariant,
    }
  );
}

// ─── Module Config ────────────────────────────────────────────────────────────

export const MODULE_CONFIG: Record<string, { labelKey: string; icon?: string }> = {
  // Core modules
  AUTH: { labelKey: "auditLogs.moduleNames.AUTH", icon: "key" },
  CRM: { labelKey: "auditLogs.moduleNames.CRM", icon: "users" },
  RESIDENT: { labelKey: "auditLogs.moduleNames.RESIDENT", icon: "user" },
  TENANT: { labelKey: "auditLogs.moduleNames.TENANT", icon: "user" },

  // Building management
  BUILDING: { labelKey: "auditLogs.moduleNames.BUILDING", icon: "building" },
  APARTMENT: { labelKey: "auditLogs.moduleNames.APARTMENT", icon: "home" },
  ROOM: { labelKey: "auditLogs.moduleNames.ROOM", icon: "door" },
  BED: { labelKey: "auditLogs.moduleNames.BED", icon: "bed" },

  // Financial
  INVOICE: { labelKey: "auditLogs.moduleNames.INVOICE", icon: "file-text" },
  PAYMENT: { labelKey: "auditLogs.moduleNames.PAYMENT", icon: "credit-card" },
  BILL: { labelKey: "auditLogs.moduleNames.BILL", icon: "receipt" },
  CONTRACT: { labelKey: "auditLogs.moduleNames.CONTRACT", icon: "file-signature" },

  // Operations
  INCIDENT: { labelKey: "auditLogs.moduleNames.INCIDENT", icon: "alert-triangle" },
  NOTIFICATION: { labelKey: "auditLogs.moduleNames.NOTIFICATION", icon: "bell" },
  POST: { labelKey: "auditLogs.moduleNames.POST", icon: "file-text" },
  MESSAGE: { labelKey: "auditLogs.moduleNames.MESSAGE", icon: "message-square" },

  // System
  ACCOUNT: { labelKey: "auditLogs.moduleNames.ACCOUNT", icon: "user-cog" },
  USER: { labelKey: "auditLogs.moduleNames.USER", icon: "user" },
  SETTINGS: { labelKey: "auditLogs.moduleNames.SETTINGS", icon: "settings" },
  SYSTEM: { labelKey: "auditLogs.moduleNames.SYSTEM", icon: "monitor" },
  AUDIT: { labelKey: "auditLogs.moduleNames.AUDIT", icon: "shield" },

  // Utilities
  BATCH: { labelKey: "auditLogs.moduleNames.BATCH", icon: "layers" },
  EXPORT: { labelKey: "auditLogs.moduleNames.EXPORT", icon: "download" },
  IMPORT: { labelKey: "auditLogs.moduleNames.IMPORT", icon: "upload" },
};

export function getModuleConfig(module: string) {
  return MODULE_CONFIG[module] ?? { labelKey: "", icon: undefined };
}

// ─── Filter Options ──────────────────────────────────────────────────────────
// Filter values are raw API enums; labels resolve via t() at render time.

export const ACTION_OPTIONS = [
  { value: "", labelKey: "auditLogs.filters.allActions" },
  { value: "CREATE", labelKey: "auditLogs.actionNames.CREATE" },
  { value: "UPDATE", labelKey: "auditLogs.actionNames.UPDATE" },
  { value: "DELETE", labelKey: "auditLogs.actionNames.DELETE" },
  { value: "ASSIGN", labelKey: "auditLogs.actionNames.ASSIGN" },
  { value: "APPROVE", labelKey: "auditLogs.actionNames.APPROVE" },
  { value: "REJECT", labelKey: "auditLogs.actionNames.REJECT" },
  { value: "SEND", labelKey: "auditLogs.actionNames.SEND" },
  { value: "LOGIN", labelKey: "auditLogs.actionNames.LOGIN" },
  { value: "LOGOUT", labelKey: "auditLogs.actionNames.LOGOUT" },
];

export const SEVERITY_OPTIONS = [
  { value: "", labelKey: "auditLogs.filters.allSeverities" },
  { value: AuditLogItemSeverity.LOW, labelKey: "auditLogs.severityNames.LOW" },
  { value: AuditLogItemSeverity.MEDIUM, labelKey: "auditLogs.severityNames.MEDIUM" },
  { value: AuditLogItemSeverity.HIGH, labelKey: "auditLogs.severityNames.HIGH" },
  { value: AuditLogItemSeverity.CRITICAL, labelKey: "auditLogs.severityNames.CRITICAL" },
];

export const MODULE_OPTIONS = [
  { value: "", labelKey: "auditLogs.filters.allModules" },
  { value: "AUTH", labelKey: "auditLogs.moduleNames.AUTH" },
  { value: "CRM", labelKey: "auditLogs.moduleNames.CRM" },
  { value: "RESIDENT", labelKey: "auditLogs.moduleNames.RESIDENT" },
  { value: "TENANT", labelKey: "auditLogs.moduleNames.TENANT" },
  { value: "BUILDING", labelKey: "auditLogs.moduleNames.BUILDING" },
  { value: "APARTMENT", labelKey: "auditLogs.moduleNames.APARTMENT" },
  { value: "ROOM", labelKey: "auditLogs.moduleNames.ROOM" },
  { value: "INVOICE", labelKey: "auditLogs.moduleNames.INVOICE" },
  { value: "PAYMENT", labelKey: "auditLogs.moduleNames.PAYMENT" },
  { value: "INCIDENT", labelKey: "auditLogs.moduleNames.INCIDENT" },
  { value: "NOTIFICATION", labelKey: "auditLogs.moduleNames.NOTIFICATION" },
  { value: "POST", labelKey: "auditLogs.moduleNames.POST" },
  { value: "ACCOUNT", labelKey: "auditLogs.moduleNames.ACCOUNT" },
  { value: "CONTRACT", labelKey: "auditLogs.moduleNames.CONTRACT" },
];
