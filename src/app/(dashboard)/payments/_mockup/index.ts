import type { Payment } from "../_types";

export const mockPayments: Payment[] = [
  {
    id: "1",
    txId: "TXN-20250315-001",
    tenant: "Lê Văn Cường",
    room: "C312",
    invoiceNumber: "HD-2025-003",
    amount: 5800000,
    method: "transfer",
    status: "success",
    paidAt: "2025-03-15 09:42",
  },
  {
    id: "2",
    txId: "TXN-20250310-002",
    tenant: "Nguyễn Thị Hoa",
    room: "B102",
    invoiceNumber: "HD-2025-008",
    amount: 2900000,
    method: "cash",
    status: "success",
    paidAt: "2025-03-10 14:00",
  },
  {
    id: "3",
    txId: "TXN-20250320-003",
    tenant: "Trần Văn Nam",
    room: "A205",
    invoiceNumber: "HD-2025-012",
    amount: 4100000,
    method: "transfer",
    status: "failed",
    paidAt: "2025-03-20 11:15",
  },
];

export const methodLabel: Record<string, string> = {
  transfer: "Chuyển khoản",
  cash: "Tiền mặt",
  momo: "MoMo",
  vnpay: "VNPay",
};

export const methodOptions = [
  { value: "", label: "Tất cả hình thức" },
  { value: "transfer", label: "Chuyển khoản" },
  { value: "cash", label: "Tiền mặt" },
  { value: "momo", label: "MoMo" },
];

export const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "success", label: "Thành công" },
  { value: "failed", label: "Thất bại" },
];
