import type { Bill } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockBills: Bill[] = [
  {
    id: "1",
    invoiceNumber: "HD-2025-001",
    tenant: "Nguyễn Văn An",
    room: "A101",
    building: "Tòa A",
    total: 4500000,
    status: "overdue",
    dueDate: "2025-03-31",
    period: "Tháng 3/2025",
  },
  {
    id: "2",
    invoiceNumber: "HD-2025-002",
    tenant: "Trần Thị Bình",
    room: "B205",
    building: "Tòa B",
    total: 3200000,
    status: "pending",
    dueDate: "2025-04-30",
    period: "Tháng 4/2025",
  },
  {
    id: "3",
    invoiceNumber: "HD-2025-003",
    tenant: "Lê Văn Cường",
    room: "C312",
    building: "Tòa C",
    total: 5800000,
    status: "paid",
    dueDate: "2025-03-31",
    period: "Tháng 3/2025",
  },
  {
    id: "4",
    invoiceNumber: "HD-2025-004",
    tenant: "Phạm Thị Dung",
    room: "A203",
    building: "Tòa A",
    total: 2900000,
    status: "draft",
    dueDate: "2025-04-30",
    period: "Tháng 4/2025",
  },
];

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Nháp", variant: "default" },
  pending: { label: "Chờ thanh toán", variant: "warning" },
  paid: { label: "Đã thu", variant: "success" },
  overdue: { label: "Quá hạn", variant: "danger" },
  cancelled: { label: "Đã hủy", variant: "secondary" },
};

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "draft", label: "Nháp" },
  { value: "pending", label: "Chờ thanh toán" },
  { value: "paid", label: "Đã thu" },
  { value: "overdue", label: "Quá hạn" },
];

export const monthOptions = [
  { value: "", label: "Tất cả tháng" },
  { value: "2025-04", label: "Tháng 4/2025" },
  { value: "2025-03", label: "Tháng 3/2025" },
];
