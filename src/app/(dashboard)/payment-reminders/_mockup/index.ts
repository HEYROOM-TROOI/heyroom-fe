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

export const reminderTypeConfig: Record<
  ReminderType,
  { label: string; variant: BadgeVariant }
> = {
  BEFORE_DUE: { label: "Trước hạn", variant: "info" },
  AFTER_DUE: { label: "Sau hạn", variant: "warning" },
  ON_DUE_DATE: { label: "Đúng hạn", variant: "default" },
};

export const reminderTypeOptions = [
  { value: "", label: "Tất cả loại nhắc" },
  { value: "BEFORE_DUE", label: "Trước hạn" },
  { value: "AFTER_DUE", label: "Sau hạn" },
  { value: "ON_DUE_DATE", label: "Đúng hạn" },
];

export const statusConfig: Record<PolicyStatus, { label: string; variant: BadgeVariant }> = {
  ACTIVE: { label: "Hoạt động", variant: "success" },
  INACTIVE: { label: "Không hoạt động", variant: "secondary" },
};

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "INACTIVE", label: "Không hoạt động" },
];

export const channelOptions: { value: Channel; label: string }[] = [
  { value: "APP_PUSH", label: "App Push" },
  { value: "SMS", label: "SMS" },
  { value: "EMAIL", label: "Email" },
  { value: "ZALO", label: "Zalo" },
];

export const targetTypeOptions = [
  { value: "ALL", label: "Tất cả" },
  { value: "BUILDING", label: "Tòa nhà" },
  { value: "APARTMENT", label: "Căn hộ" },
  { value: "ROOM", label: "Phòng" },
  { value: "RESIDENT", label: "Cư dân" },
];

export const DAYS_OFFSET_HELP = {
  BEFORE_DUE: "Số ngày trước ngày đến hạn (VD: -7 = 7 ngày trước hạn)",
  AFTER_DUE: "Số ngày sau ngày quá hạn (VD: 3 = 3 ngày sau khi quá hạn)",
  ON_DUE_DATE: "Ngày đến hạn (days_offset = 0)",
} as const;
