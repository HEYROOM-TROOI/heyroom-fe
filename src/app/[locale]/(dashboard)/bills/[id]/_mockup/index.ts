import type { BillDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

export const mockBill: BillDetail = {
  id: "1",
  invoiceNumber: "HD-2025-001",
  period: "Tháng 3/2025",
  status: "overdue",
  dueDate: "2025-03-31",
  createdAt: "2025-03-01",
  tenant: {
    id: "1",
    name: "Nguyễn Văn An",
    phone: "0901234567",
    email: "an.nguyen@email.com",
  },
  room: "A101",
  building: "Tòa A",
  items: [
    { id: "1", name: "Tiền thuê phòng", quantity: 1, unitPrice: 2500000, total: 2500000 },
    { id: "2", name: "Phí dịch vụ", quantity: 1, unitPrice: 200000, total: 200000 },
    { id: "3", name: "Tiền điện (150 kWh)", quantity: 150, unitPrice: 3500, total: 525000 },
    { id: "4", name: "Tiền nước (5 m³)", quantity: 5, unitPrice: 15000, total: 75000 },
  ],
  subtotal: 3300000,
  discount: 0,
  total: 3300000,
  note: "",
  paymentHistory: [
    { id: "1", date: "2025-03-05", amount: 0, method: "", note: "Đã gửi nhắc lần 1" },
    {
      id: "2",
      date: "2025-04-01",
      amount: 0,
      method: "",
      note: "Đã gửi nhắc lần 2 (quá hạn)",
    },
  ],
};

/** Legacy mockup status map — labels resolve via t(labelKey) at render time. */
export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  draft: { labelKey: "status.DRAFT", variant: "default" },
  pending: { labelKey: "status.ISSUED", variant: "warning" },
  paid: { labelKey: "status.PAID", variant: "success" },
  overdue: { labelKey: "status.OVERDUE", variant: "danger" },
  cancelled: { labelKey: "status.CANCELLED", variant: "secondary" },
};
