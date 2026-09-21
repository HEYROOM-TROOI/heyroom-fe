export type PaymentMethod = "transfer" | "cash" | "momo" | "vnpay";
export type PaymentStatus = "success" | "failed";

export interface Payment {
  id: string;
  txId: string;
  tenant: string;
  room: string;
  invoiceNumber: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
}
