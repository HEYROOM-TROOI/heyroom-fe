export type BillDetailStatus = "draft" | "pending" | "paid" | "overdue" | "cancelled";

export interface BillLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BillPaymentHistoryItem {
  id: string;
  date: string;
  amount: number;
  method: string;
  note: string;
}

export interface BillDetail {
  id: string;
  invoiceNumber: string;
  period: string;
  status: BillDetailStatus;
  dueDate: string;
  createdAt: string;
  tenant: { id: string; name: string; phone: string; email: string };
  room: string;
  building: string;
  items: BillLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  note: string;
  paymentHistory: BillPaymentHistoryItem[];
}
