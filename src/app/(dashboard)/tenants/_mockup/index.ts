import type { Tenant } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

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

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  active: { label: "Hoạt động", variant: "success" },
  inactive: { label: "Không hoạt động", variant: "secondary" },
};

export const residenceRecordStatusConfig: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  not_registered: { label: "Chưa đăng ký", variant: "secondary" },
  in_progress: { label: "Đang xử lý", variant: "warning" },
  returned: { label: "Bị trả về", variant: "danger" },
  registered: { label: "Đã có tạm trú", variant: "success" },
  expiring_soon: { label: "Sắp hết hạn", variant: "warning" },
  expired: { label: "Hết hạn", variant: "danger" },
  pending_deletion: { label: "Cần xóa tạm trú", variant: "warning" },
  deleted: { label: "Đã xóa tạm trú", variant: "secondary" },
};

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "active", label: "Hoạt động" },
  { value: "inactive", label: "Không hoạt động" },
];

export const residenceRecordStatusOptions = [
  { value: "", label: "Tất cả hồ sơ" },
  { value: "not_registered", label: "Chưa đăng ký" },
  { value: "in_progress", label: "Đang xử lý" },
  { value: "returned", label: "Bị trả về" },
  { value: "registered", label: "Đã có tạm trú" },
  { value: "expiring_soon", label: "Sắp hết hạn" },
  { value: "expired", label: "Hết hạn" },
  { value: "pending_deletion", label: "Cần xóa tạm trú" },
  { value: "deleted", label: "Đã xóa tạm trú" },
];
