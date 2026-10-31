import type { BadgeVariant } from "@/components/ui/badge";
import type { DebtReminderPolicyCreateBodyChannelsItem } from "@/api/models";

export type ReminderType = "BEFORE_DUE" | "AFTER_DUE" | "ON_DUE_DATE";
export type PolicyStatus = "ACTIVE" | "INACTIVE";
export type Channel = DebtReminderPolicyCreateBodyChannelsItem;
export type TargetType = "ALL" | "BUILDING" | "APARTMENT" | "ROOM" | "RESIDENT";

export type PolicyTargetEntry = {
  targetType: TargetType;
  targetId?: string | null;
};

/**
 * Label lookups resolve through the `billing` namespace at render time
 * (FE-I18N-01 §4.6 — enum values stay stable data). Option lists are
 * factories taking the namespace translator.
 */
type Translate = (key: string) => string;

export const reminderTypeConfig: Record<
  ReminderType,
  { labelKey: string; variant: BadgeVariant }
> = {
  BEFORE_DUE: { labelKey: "reminderType.BEFORE_DUE", variant: "info" },
  AFTER_DUE: { labelKey: "reminderType.AFTER_DUE", variant: "warning" },
  ON_DUE_DATE: { labelKey: "reminderType.ON_DUE_DATE", variant: "default" },
};

export function reminderTypeOptions(t: Translate) {
  return [
    { value: "", label: t("reminders.allTypes") },
    { value: "BEFORE_DUE", label: t("reminderType.BEFORE_DUE") },
    { value: "AFTER_DUE", label: t("reminderType.AFTER_DUE") },
    { value: "ON_DUE_DATE", label: t("reminderType.ON_DUE_DATE") },
  ];
}

export const statusConfig: Record<PolicyStatus, { labelKey: string; variant: BadgeVariant }> =
  {
    ACTIVE: { labelKey: "policyStatus.ACTIVE", variant: "success" },
    INACTIVE: { labelKey: "policyStatus.INACTIVE", variant: "secondary" },
  };

export function statusOptions(t: Translate) {
  return [
    { value: "", label: t("common.allStatuses") },
    { value: "ACTIVE", label: t("policyStatus.ACTIVE") },
    { value: "INACTIVE", label: t("policyStatus.INACTIVE") },
  ];
}

export function channelOptions(t: Translate): { value: Channel; label: string }[] {
  return [
    { value: "APP_PUSH", label: t("channel.APP_PUSH") },
    { value: "SMS", label: t("channel.SMS") },
    { value: "EMAIL", label: t("channel.EMAIL") },
    { value: "ZALO", label: t("channel.ZALO") },
  ];
}

export function targetTypeOptions(t: Translate) {
  return [
    { value: "ALL", label: t("targetType.ALL") },
    { value: "BUILDING", label: t("targetType.BUILDING") },
    { value: "APARTMENT", label: t("targetType.APARTMENT") },
    { value: "ROOM", label: t("targetType.ROOM") },
    { value: "RESIDENT", label: t("targetType.RESIDENT") },
  ];
}

export const DAYS_OFFSET_HELP: Record<ReminderType, string> = {
  BEFORE_DUE: "reminders.helpBeforeDue",
  AFTER_DUE: "reminders.helpAfterDue",
  ON_DUE_DATE: "reminders.helpOnDue",
};
