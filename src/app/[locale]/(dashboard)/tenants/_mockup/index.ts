import type { Tenant } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

/**
 * Mock tenant rows — person/place names are demo data, not UI copy.
 * Status labels use `labelKey` resolved in the `tenants` namespace
 * (`mockup.*`) with t() at render time.
 */
export const mockTenants: Tenant[] = [
  {
    id: "1",
    fullName: "Nguyễn Văn An",
    email: "an.nguyen@email.com",
    phone: "0901234567",
    nationalId: "001234567890",
    status: "active",
    residenceRecordStatus: "registered",
    room: "A101",
    building: "Tòa A",
    checkInDate: "2024-01-15",
  },
  {
    id: "2",
    fullName: "Trần Thị Bình",
    email: "binh.tran@email.com",
    phone: "0912345678",
    nationalId: "001234567891",
    status: "active",
    residenceRecordStatus: "in_progress",
    room: "B205",
    building: "Tòa B",
    checkInDate: "2024-03-01",
  },
  {
    id: "3",
    fullName: "Lê Văn Cường",
    email: "cuong.le@email.com",
    phone: "0923456789",
    nationalId: "001234567892",
    status: "moved_out",
    residenceRecordStatus: "not_registered",
    room: "C312",
    building: "Tòa C",
    checkInDate: "2023-06-01",
  },
  {
    id: "4",
    fullName: "Phạm Thị Dung",
    email: "dung.pham@email.com",
    phone: "0934567890",
    nationalId: "001234567893",
    status: "pending",
    residenceRecordStatus: "not_registered",
    room: "A203",
    building: "Tòa A",
    checkInDate: "2025-05-01",
  },
];

export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  active: { labelKey: "mockup.statuses.active", variant: "success" },
  inactive: { labelKey: "mockup.statuses.inactive", variant: "secondary" },
};

export const residenceRecordStatusConfig: Record<
  string,
  { labelKey: string; variant: BadgeVariant }
> = {
  not_registered: { labelKey: "mockup.rrStatuses.not_registered", variant: "secondary" },
  in_progress: { labelKey: "mockup.rrStatuses.in_progress", variant: "warning" },
  returned: { labelKey: "mockup.rrStatuses.returned", variant: "danger" },
  registered: { labelKey: "mockup.rrStatuses.registered", variant: "success" },
  expiring_soon: { labelKey: "mockup.rrStatuses.expiring_soon", variant: "warning" },
  expired: { labelKey: "mockup.rrStatuses.expired", variant: "danger" },
  pending_deletion: { labelKey: "mockup.rrStatuses.pending_deletion", variant: "warning" },
  deleted: { labelKey: "mockup.rrStatuses.deleted", variant: "secondary" },
};

export const statusOptions = [
  { value: "", labelKey: "mockup.statusOptions.all" },
  { value: "active", labelKey: "mockup.statusOptions.active" },
  { value: "inactive", labelKey: "mockup.statusOptions.inactive" },
];

export const residenceRecordStatusOptions = [
  { value: "", labelKey: "mockup.rrFilterAll" },
  { value: "not_registered", labelKey: "mockup.rrStatuses.not_registered" },
  { value: "in_progress", labelKey: "mockup.rrStatuses.in_progress" },
  { value: "returned", labelKey: "mockup.rrStatuses.returned" },
  { value: "registered", labelKey: "mockup.rrStatuses.registered" },
  { value: "expiring_soon", labelKey: "mockup.rrStatuses.expiring_soon" },
  { value: "expired", labelKey: "mockup.rrStatuses.expired" },
  { value: "pending_deletion", labelKey: "mockup.rrStatuses.pending_deletion" },
  { value: "deleted", labelKey: "mockup.rrStatuses.deleted" },
];
