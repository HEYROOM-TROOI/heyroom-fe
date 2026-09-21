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

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Nháp", variant: "default" },
  pending: { label: "Chờ thanh toán", variant: "warning" },
  paid: { label: "Đã thu", variant: "success" },
  overdue: { label: "Quá hạn", variant: "danger" },
  cancelled: { label: "Đã hủy", variant: "secondary" },
};
