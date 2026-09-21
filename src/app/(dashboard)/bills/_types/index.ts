export type BillStatus = "draft" | "pending" | "paid" | "overdue" | "cancelled";

export interface Bill {
  id: string;
  invoiceNumber: string;
  tenant: string;
  room: string;
  building: string;
  total: number;
  status: BillStatus;
  dueDate: string;
  period: string;
}
export interface LineItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}
