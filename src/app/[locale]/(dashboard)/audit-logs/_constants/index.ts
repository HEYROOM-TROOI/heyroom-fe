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
  // HeyRoom business events (module-specific codes written by the BE services)
  OWNER_APPLICATION_PLAN_CHOSEN: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_PLAN_CHOSEN",
    variant: "info",
  },
  SERVICE_AGREEMENT_SIGNED_BY_OWNER: {
    labelKey: "auditLogs.actionNames.SERVICE_AGREEMENT_SIGNED_BY_OWNER",
    variant: "success",
  },
  SERVICE_AGREEMENT_VIEWED: {
    labelKey: "auditLogs.actionNames.SERVICE_AGREEMENT_VIEWED",
    variant: "warning",
  },
  OWNER_APPLICATION_WITHDRAWN: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_WITHDRAWN",
    variant: "default",
  },
  CHECKOUT_REQUESTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REQUESTED",
    variant: "warning",
  },
  CHECKOUT_ENDED_BY_OWNER: {
    labelKey: "auditLogs.actionNames.CHECKOUT_ENDED_BY_OWNER",
    variant: "warning",
  },
  CHECKOUT_ACCEPTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_ACCEPTED",
    variant: "success",
  },
  CHECKOUT_REJECTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REJECTED",
    variant: "danger",
  },
  CHECKOUT_CANCELLED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_CANCELLED",
    variant: "default",
  },
  CHECKOUT_HANDED_OVER: {
    labelKey: "auditLogs.actionNames.CHECKOUT_HANDED_OVER",
    variant: "info",
  },
  CHECKOUT_STATEMENT_SENT: {
    labelKey: "auditLogs.actionNames.CHECKOUT_STATEMENT_SENT",
    variant: "info",
  },
  CHECKOUT_STATEMENT_ACCEPTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_STATEMENT_ACCEPTED",
    variant: "success",
  },
  CHECKOUT_STATEMENT_DISPUTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_STATEMENT_DISPUTED",
    variant: "danger",
  },
  CHECKOUT_STATEMENT_AUTO_ACCEPTED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_STATEMENT_AUTO_ACCEPTED",
    variant: "default",
  },
  CHECKOUT_REFUND_ACCOUNT_SET: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REFUND_ACCOUNT_SET",
    variant: "default",
  },
  CHECKOUT_REFUND_SENT: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REFUND_SENT",
    variant: "success",
  },
  CHECKOUT_REFUND_RECEIVED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REFUND_RECEIVED",
    variant: "success",
  },
  CHECKOUT_REFUND_NOT_RECEIVED: {
    labelKey: "auditLogs.actionNames.CHECKOUT_REFUND_NOT_RECEIVED",
    variant: "danger",
  },
  CHECKOUT_VIEWED_BY_ADMIN: {
    labelKey: "auditLogs.actionNames.CHECKOUT_VIEWED_BY_ADMIN",
    variant: "warning",
  },
  PAYMENT_OFFSET_FROM_DEPOSIT: {
    labelKey: "auditLogs.actionNames.PAYMENT_OFFSET_FROM_DEPOSIT",
    variant: "info",
  },
  SEPAY_WEBHOOK_REJECTED: {
    labelKey: "auditLogs.actionNames.SEPAY_WEBHOOK_REJECTED",
    variant: "danger",
  },
  PLATFORM_PAYMENT_MATCHED_MANUALLY: {
    labelKey: "auditLogs.actionNames.PLATFORM_PAYMENT_MATCHED_MANUALLY",
    variant: "warning",
  },
  PLATFORM_SEPAY_SYNCED: {
    labelKey: "auditLogs.actionNames.PLATFORM_SEPAY_SYNCED",
    variant: "default",
  },
  BILLING_AUTO_RUN: {
    labelKey: "auditLogs.actionNames.BILLING_AUTO_RUN",
    variant: "info",
  },
  BILLING_SETTINGS_UPDATED: {
    labelKey: "auditLogs.actionNames.BILLING_SETTINGS_UPDATED",
    variant: "warning",
  },
  METER_READING_SUBMITTED: {
    labelKey: "auditLogs.actionNames.METER_READING_SUBMITTED",
    variant: "default",
  },
  METER_READING_RECORDED: {
    labelKey: "auditLogs.actionNames.METER_READING_RECORDED",
    variant: "default",
  },
  METER_READING_APPROVED: {
    labelKey: "auditLogs.actionNames.METER_READING_APPROVED",
    variant: "success",
  },
  METER_READING_REJECTED: {
    labelKey: "auditLogs.actionNames.METER_READING_REJECTED",
    variant: "danger",
  },
  CONTRACT_OCCUPANCY_UPDATED: {
    labelKey: "auditLogs.actionNames.CONTRACT_OCCUPANCY_UPDATED",
    variant: "default",
  },
  SERVICE_PLAN_CREATED: {
    labelKey: "auditLogs.actionNames.SERVICE_PLAN_CREATED",
    variant: "success",
  },
  SERVICE_PLAN_REORDERED: {
    labelKey: "auditLogs.actionNames.SERVICE_PLAN_REORDERED",
    variant: "default",
  },
  SERVICE_PLAN_DELETED: {
    labelKey: "auditLogs.actionNames.SERVICE_PLAN_DELETED",
    variant: "danger",
  },
  PLATFORM_PAYMENT_RECEIVED: {
    labelKey: "auditLogs.actionNames.PLATFORM_PAYMENT_RECEIVED",
    variant: "success",
  },
  OWNER_APPLICATION_CHANGES_REQUESTED: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_CHANGES_REQUESTED",
    variant: "warning",
  },
  PLATFORM_REFUND_OPENED: {
    labelKey: "auditLogs.actionNames.PLATFORM_REFUND_OPENED",
    variant: "warning",
  },
  PLATFORM_REFUND_ACCOUNT_DECLARED: {
    labelKey: "auditLogs.actionNames.PLATFORM_REFUND_ACCOUNT_DECLARED",
    variant: "info",
  },
  PLATFORM_REFUND_SENT: {
    labelKey: "auditLogs.actionNames.PLATFORM_REFUND_SENT",
    variant: "success",
  },
  PLATFORM_REFUND_NOT_RECEIVED: {
    labelKey: "auditLogs.actionNames.PLATFORM_REFUND_NOT_RECEIVED",
    variant: "danger",
  },
  PLATFORM_REFUND_COMPLETED: {
    labelKey: "auditLogs.actionNames.PLATFORM_REFUND_COMPLETED",
    variant: "success",
  },
  PLATFORM_PAYMENT_REFUNDED: {
    labelKey: "auditLogs.actionNames.PLATFORM_PAYMENT_REFUNDED",
    variant: "danger",
  },
  PLAN_RENEWAL_REQUESTED: {
    labelKey: "auditLogs.actionNames.PLAN_RENEWAL_REQUESTED",
    variant: "info",
  },
  BANNER_CREATED: { labelKey: "auditLogs.actionNames.BANNER_CREATED", variant: "success" },
  BANNER_UPDATED: { labelKey: "auditLogs.actionNames.BANNER_UPDATED", variant: "info" },
  BANNER_LAYOUT_UPDATED: {
    labelKey: "auditLogs.actionNames.BANNER_LAYOUT_UPDATED",
    variant: "info",
  },
  BANNER_DELETED: { labelKey: "auditLogs.actionNames.BANNER_DELETED", variant: "danger" },
  VOUCHER_CREATED: { labelKey: "auditLogs.actionNames.VOUCHER_CREATED", variant: "success" },
  VOUCHER_UPDATED: { labelKey: "auditLogs.actionNames.VOUCHER_UPDATED", variant: "warning" },
  VOUCHER_DELETED: { labelKey: "auditLogs.actionNames.VOUCHER_DELETED", variant: "danger" },
  SERVICE_PLAN_UPDATED: {
    labelKey: "auditLogs.actionNames.SERVICE_PLAN_UPDATED",
    variant: "warning",
  },
  USER_EMAIL_VERIFIED: {
    labelKey: "auditLogs.actionNames.USER_EMAIL_VERIFIED",
    variant: "success",
  },
  LOGIN_SUCCESS: { labelKey: "auditLogs.actionNames.LOGIN_SUCCESS", variant: "default" },
  LOGIN_FAILED: { labelKey: "auditLogs.actionNames.LOGIN_FAILED", variant: "danger" },
  PASSWORD_CHANGED: { labelKey: "auditLogs.actionNames.PASSWORD_CHANGED", variant: "warning" },
  PASSWORD_RESET_COMPLETED: {
    labelKey: "auditLogs.actionNames.PASSWORD_RESET_COMPLETED",
    variant: "warning",
  },
  ROLE_CHANGED: { labelKey: "auditLogs.actionNames.ROLE_CHANGED", variant: "warning" },
  ACCOUNT_LOCKED: { labelKey: "auditLogs.actionNames.ACCOUNT_LOCKED", variant: "danger" },
  ACCOUNT_UNLOCKED: { labelKey: "auditLogs.actionNames.ACCOUNT_UNLOCKED", variant: "success" },
  TOKEN_REUSE_DETECTED: {
    labelKey: "auditLogs.actionNames.TOKEN_REUSE_DETECTED",
    variant: "danger",
  },
  USER_REGISTERED: { labelKey: "auditLogs.actionNames.USER_REGISTERED", variant: "success" },
  LEGAL_PROFILE_CREATED: {
    labelKey: "auditLogs.actionNames.LEGAL_PROFILE_CREATED",
    variant: "success",
  },
  LEGAL_PROFILE_UPDATED: {
    labelKey: "auditLogs.actionNames.LEGAL_PROFILE_UPDATED",
    variant: "info",
  },
  OWNER_APPLICATION_SUBMITTED: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_SUBMITTED",
    variant: "info",
  },
  OWNER_APPLICATION_APPROVED: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_APPROVED",
    variant: "success",
  },
  OWNER_APPLICATION_REJECTED: {
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_REJECTED",
    variant: "danger",
  },
  PROPERTY_CREATED: { labelKey: "auditLogs.actionNames.PROPERTY_CREATED", variant: "success" },
  PROPERTY_UPDATED: { labelKey: "auditLogs.actionNames.PROPERTY_UPDATED", variant: "info" },
  BUILDING_CREATED: { labelKey: "auditLogs.actionNames.BUILDING_CREATED", variant: "success" },
  ROOM_CREATED: { labelKey: "auditLogs.actionNames.ROOM_CREATED", variant: "success" },
  ROOM_UPDATED: { labelKey: "auditLogs.actionNames.ROOM_UPDATED", variant: "info" },
  PROPERTY_LISTING_CREATED: {
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_CREATED",
    variant: "success",
  },
  PROPERTY_LISTING_UPDATED: {
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_UPDATED",
    variant: "info",
  },
  PROPERTY_LISTING_MEDIA_ADDED: {
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_ADDED",
    variant: "success",
  },
  PROPERTY_LISTING_MEDIA_ORDERED: {
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_ORDERED",
    variant: "info",
  },
  PROPERTY_LISTING_MEDIA_REMOVED: {
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_REMOVED",
    variant: "danger",
  },
  LISTING_CONTACT_REVEALED: {
    labelKey: "auditLogs.actionNames.LISTING_CONTACT_REVEALED",
    variant: "warning",
  },
  PROPERTY_INQUIRY_CREATED: {
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_CREATED",
    variant: "info",
  },
  PROPERTY_INQUIRY_ACCEPTED: {
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_ACCEPTED",
    variant: "success",
  },
  PROPERTY_INQUIRY_REJECTED: {
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_REJECTED",
    variant: "danger",
  },
  RENTAL_RESIDENT_LINKED: {
    labelKey: "auditLogs.actionNames.RENTAL_RESIDENT_LINKED",
    variant: "success",
  },
  RESIDENT_CREATED: { labelKey: "auditLogs.actionNames.RESIDENT_CREATED", variant: "success" },
  TENANT_INVITATION_ISSUED: {
    labelKey: "auditLogs.actionNames.TENANT_INVITATION_ISSUED",
    variant: "info",
  },
  TENANT_INVITATION_ACCEPTED: {
    labelKey: "auditLogs.actionNames.TENANT_INVITATION_ACCEPTED",
    variant: "success",
  },
  CREATED: { labelKey: "auditLogs.actionNames.CREATED", variant: "success" },
  SUBMITTED_FOR_SIGNATURE: {
    labelKey: "auditLogs.actionNames.SUBMITTED_FOR_SIGNATURE",
    variant: "info",
  },
  SIGNER_SIGNED: { labelKey: "auditLogs.actionNames.SIGNER_SIGNED", variant: "success" },
  ACTIVATED: { labelKey: "auditLogs.actionNames.ACTIVATED", variant: "success" },
  CANCELLED: { labelKey: "auditLogs.actionNames.CANCELLED", variant: "danger" },
  TERMINATED: { labelKey: "auditLogs.actionNames.TERMINATED", variant: "danger" },
  CONTRACT_DOCUMENT_VIEWED: {
    labelKey: "auditLogs.actionNames.CONTRACT_DOCUMENT_VIEWED",
    variant: "warning",
  },
  MOVE_IN_BILL_ISSUED: {
    labelKey: "auditLogs.actionNames.MOVE_IN_BILL_ISSUED",
    variant: "info",
  },
  BILL_ISSUED: { labelKey: "auditLogs.actionNames.BILL_ISSUED", variant: "info" },
  PAYMENT_REPORTED_PENDING: {
    labelKey: "auditLogs.actionNames.PAYMENT_REPORTED_PENDING",
    variant: "info",
  },
  PAYMENT_CONFIRMED: {
    labelKey: "auditLogs.actionNames.PAYMENT_CONFIRMED",
    variant: "success",
  },
  PAYMENT_REJECTED: { labelKey: "auditLogs.actionNames.PAYMENT_REJECTED", variant: "danger" },
  PAYMENT_RECORDED_CONFIRMED: {
    labelKey: "auditLogs.actionNames.PAYMENT_RECORDED_CONFIRMED",
    variant: "success",
  },
  PAYMENT_ACKNOWLEDGED_BY_TENANT: {
    labelKey: "auditLogs.actionNames.PAYMENT_ACKNOWLEDGED_BY_TENANT",
    variant: "success",
  },
  PAYMENT_DETAIL_VIEWED: {
    labelKey: "auditLogs.actionNames.PAYMENT_DETAIL_VIEWED",
    variant: "warning",
  },
  PAYMENT_LEDGER_EXPORTED: {
    labelKey: "auditLogs.actionNames.PAYMENT_LEDGER_EXPORTED",
    variant: "warning",
  },
  PAYMENT_ACCOUNT_CREATED: {
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_CREATED",
    variant: "warning",
  },
  PAYMENT_ACCOUNT_UPDATED: {
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_UPDATED",
    variant: "warning",
  },
  PAYMENT_ACCOUNT_DEFAULT_CHANGED: {
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_DEFAULT_CHANGED",
    variant: "warning",
  },
  PAYMENT_ACCOUNT_DELETED: {
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_DELETED",
    variant: "danger",
  },
  SEPAY_CONNECTED: { labelKey: "auditLogs.actionNames.SEPAY_CONNECTED", variant: "warning" },
  SEPAY_DISCONNECTED: {
    labelKey: "auditLogs.actionNames.SEPAY_DISCONNECTED",
    variant: "warning",
  },
  AUDIT_LOG_VIEWED: { labelKey: "auditLogs.actionNames.AUDIT_LOG_VIEWED", variant: "default" },
  AUDIT_LOG_EXPORTED: {
    labelKey: "auditLogs.actionNames.AUDIT_LOG_EXPORTED",
    variant: "warning",
  },
  API_POST: { labelKey: "auditLogs.actionNames.API_POST", variant: "info" },
  API_PUT: { labelKey: "auditLogs.actionNames.API_PUT", variant: "info" },
  API_PATCH: { labelKey: "auditLogs.actionNames.API_PATCH", variant: "info" },
  API_DELETE: { labelKey: "auditLogs.actionNames.API_DELETE", variant: "danger" },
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

export const MODULE_CONFIG: Record<string, { labelKey: string }> = {
  AUTH: { labelKey: "auditLogs.moduleNames.AUTH" },
  OWNER_ONBOARDING: { labelKey: "auditLogs.moduleNames.OWNER_ONBOARDING" },
  LEGAL_PROFILE: { labelKey: "auditLogs.moduleNames.LEGAL_PROFILE" },
  PROPERTY: { labelKey: "auditLogs.moduleNames.PROPERTY" },
  PROPERTY_LISTING: { labelKey: "auditLogs.moduleNames.PROPERTY_LISTING" },
  PROPERTY_INQUIRY: { labelKey: "auditLogs.moduleNames.PROPERTY_INQUIRY" },
  RENTAL_PROCESS: { labelKey: "auditLogs.moduleNames.RENTAL_PROCESS" },
  RESIDENT: { labelKey: "auditLogs.moduleNames.RESIDENT" },
  CONTRACT: { labelKey: "auditLogs.moduleNames.CONTRACT" },
  BILLING: { labelKey: "auditLogs.moduleNames.BILLING" },
  FILE: { labelKey: "auditLogs.moduleNames.FILE" },
  POST: { labelKey: "auditLogs.moduleNames.POST" },
  AI: { labelKey: "auditLogs.moduleNames.AI" },
  SYSTEM_CONFIG: { labelKey: "auditLogs.moduleNames.SYSTEM_CONFIG" },
  AUDIT: { labelKey: "auditLogs.moduleNames.AUDIT" },
  SUBSCRIPTION: { labelKey: "auditLogs.moduleNames.SUBSCRIPTION" },
  PROMOTION: { labelKey: "auditLogs.moduleNames.PROMOTION" },
  API: { labelKey: "auditLogs.moduleNames.API" },
};

export function getModuleConfig(module: string) {
  return MODULE_CONFIG[module] ?? { labelKey: "" };
}

// ─── Filter Options ──────────────────────────────────────────────────────────
// Filter values are raw API enums; labels resolve via t() at render time.

export const ACTION_OPTIONS = [
  { value: "", labelKey: "auditLogs.filters.allActions" },
  { value: "LOGIN_FAILED", labelKey: "auditLogs.actionNames.LOGIN_FAILED" },
  { value: "USER_REGISTERED", labelKey: "auditLogs.actionNames.USER_REGISTERED" },
  { value: "LEGAL_PROFILE_CREATED", labelKey: "auditLogs.actionNames.LEGAL_PROFILE_CREATED" },
  { value: "LEGAL_PROFILE_UPDATED", labelKey: "auditLogs.actionNames.LEGAL_PROFILE_UPDATED" },
  {
    value: "OWNER_APPLICATION_SUBMITTED",
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_SUBMITTED",
  },
  {
    value: "OWNER_APPLICATION_APPROVED",
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_APPROVED",
  },
  {
    value: "OWNER_APPLICATION_REJECTED",
    labelKey: "auditLogs.actionNames.OWNER_APPLICATION_REJECTED",
  },
  { value: "PROPERTY_CREATED", labelKey: "auditLogs.actionNames.PROPERTY_CREATED" },
  { value: "PROPERTY_UPDATED", labelKey: "auditLogs.actionNames.PROPERTY_UPDATED" },
  { value: "BUILDING_CREATED", labelKey: "auditLogs.actionNames.BUILDING_CREATED" },
  { value: "ROOM_CREATED", labelKey: "auditLogs.actionNames.ROOM_CREATED" },
  { value: "ROOM_UPDATED", labelKey: "auditLogs.actionNames.ROOM_UPDATED" },
  {
    value: "PROPERTY_LISTING_CREATED",
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_CREATED",
  },
  {
    value: "PROPERTY_LISTING_UPDATED",
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_UPDATED",
  },
  {
    value: "PROPERTY_LISTING_MEDIA_ADDED",
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_ADDED",
  },
  {
    value: "PROPERTY_LISTING_MEDIA_ORDERED",
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_ORDERED",
  },
  {
    value: "PROPERTY_LISTING_MEDIA_REMOVED",
    labelKey: "auditLogs.actionNames.PROPERTY_LISTING_MEDIA_REMOVED",
  },
  {
    value: "LISTING_CONTACT_REVEALED",
    labelKey: "auditLogs.actionNames.LISTING_CONTACT_REVEALED",
  },
  {
    value: "PROPERTY_INQUIRY_CREATED",
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_CREATED",
  },
  {
    value: "PROPERTY_INQUIRY_ACCEPTED",
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_ACCEPTED",
  },
  {
    value: "PROPERTY_INQUIRY_REJECTED",
    labelKey: "auditLogs.actionNames.PROPERTY_INQUIRY_REJECTED",
  },
  {
    value: "RENTAL_RESIDENT_LINKED",
    labelKey: "auditLogs.actionNames.RENTAL_RESIDENT_LINKED",
  },
  { value: "RESIDENT_CREATED", labelKey: "auditLogs.actionNames.RESIDENT_CREATED" },
  {
    value: "TENANT_INVITATION_ISSUED",
    labelKey: "auditLogs.actionNames.TENANT_INVITATION_ISSUED",
  },
  {
    value: "TENANT_INVITATION_ACCEPTED",
    labelKey: "auditLogs.actionNames.TENANT_INVITATION_ACCEPTED",
  },
  { value: "CREATED", labelKey: "auditLogs.actionNames.CREATED" },
  {
    value: "SUBMITTED_FOR_SIGNATURE",
    labelKey: "auditLogs.actionNames.SUBMITTED_FOR_SIGNATURE",
  },
  { value: "SIGNER_SIGNED", labelKey: "auditLogs.actionNames.SIGNER_SIGNED" },
  { value: "ACTIVATED", labelKey: "auditLogs.actionNames.ACTIVATED" },
  { value: "CANCELLED", labelKey: "auditLogs.actionNames.CANCELLED" },
  { value: "TERMINATED", labelKey: "auditLogs.actionNames.TERMINATED" },
  {
    value: "CONTRACT_DOCUMENT_VIEWED",
    labelKey: "auditLogs.actionNames.CONTRACT_DOCUMENT_VIEWED",
  },
  { value: "MOVE_IN_BILL_ISSUED", labelKey: "auditLogs.actionNames.MOVE_IN_BILL_ISSUED" },
  { value: "BILL_ISSUED", labelKey: "auditLogs.actionNames.BILL_ISSUED" },
  {
    value: "PAYMENT_REPORTED_PENDING",
    labelKey: "auditLogs.actionNames.PAYMENT_REPORTED_PENDING",
  },
  { value: "PAYMENT_CONFIRMED", labelKey: "auditLogs.actionNames.PAYMENT_CONFIRMED" },
  { value: "PAYMENT_REJECTED", labelKey: "auditLogs.actionNames.PAYMENT_REJECTED" },
  {
    value: "PAYMENT_RECORDED_CONFIRMED",
    labelKey: "auditLogs.actionNames.PAYMENT_RECORDED_CONFIRMED",
  },
  {
    value: "PAYMENT_ACKNOWLEDGED_BY_TENANT",
    labelKey: "auditLogs.actionNames.PAYMENT_ACKNOWLEDGED_BY_TENANT",
  },
  { value: "PAYMENT_DETAIL_VIEWED", labelKey: "auditLogs.actionNames.PAYMENT_DETAIL_VIEWED" },
  {
    value: "PAYMENT_LEDGER_EXPORTED",
    labelKey: "auditLogs.actionNames.PAYMENT_LEDGER_EXPORTED",
  },
  {
    value: "PAYMENT_ACCOUNT_CREATED",
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_CREATED",
  },
  {
    value: "PAYMENT_ACCOUNT_UPDATED",
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_UPDATED",
  },
  {
    value: "PAYMENT_ACCOUNT_DEFAULT_CHANGED",
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_DEFAULT_CHANGED",
  },
  {
    value: "PAYMENT_ACCOUNT_DELETED",
    labelKey: "auditLogs.actionNames.PAYMENT_ACCOUNT_DELETED",
  },
  { value: "SEPAY_CONNECTED", labelKey: "auditLogs.actionNames.SEPAY_CONNECTED" },
  { value: "SEPAY_DISCONNECTED", labelKey: "auditLogs.actionNames.SEPAY_DISCONNECTED" },
  { value: "AUDIT_LOG_EXPORTED", labelKey: "auditLogs.actionNames.AUDIT_LOG_EXPORTED" },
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
  { value: "OWNER_ONBOARDING", labelKey: "auditLogs.moduleNames.OWNER_ONBOARDING" },
  { value: "LEGAL_PROFILE", labelKey: "auditLogs.moduleNames.LEGAL_PROFILE" },
  { value: "PROPERTY", labelKey: "auditLogs.moduleNames.PROPERTY" },
  { value: "PROPERTY_LISTING", labelKey: "auditLogs.moduleNames.PROPERTY_LISTING" },
  { value: "PROPERTY_INQUIRY", labelKey: "auditLogs.moduleNames.PROPERTY_INQUIRY" },
  { value: "RENTAL_PROCESS", labelKey: "auditLogs.moduleNames.RENTAL_PROCESS" },
  { value: "RESIDENT", labelKey: "auditLogs.moduleNames.RESIDENT" },
  { value: "CONTRACT", labelKey: "auditLogs.moduleNames.CONTRACT" },
  { value: "CHECKOUT", labelKey: "auditLogs.moduleNames.CHECKOUT" },
  { value: "BILLING", labelKey: "auditLogs.moduleNames.BILLING" },
  { value: "FILE", labelKey: "auditLogs.moduleNames.FILE" },
  { value: "POST", labelKey: "auditLogs.moduleNames.POST" },
  { value: "AI", labelKey: "auditLogs.moduleNames.AI" },
  { value: "SUBSCRIPTION", labelKey: "auditLogs.moduleNames.SUBSCRIPTION" },
  { value: "PROMOTION", labelKey: "auditLogs.moduleNames.PROMOTION" },
  { value: "SYSTEM_CONFIG", labelKey: "auditLogs.moduleNames.SYSTEM_CONFIG" },
  { value: "AUDIT", labelKey: "auditLogs.moduleNames.AUDIT" },
];
