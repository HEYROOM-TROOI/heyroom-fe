import { mainInstance } from "@/api/mutator/custom-instance";

export type BillStatus = "DRAFT" | "ISSUED" | "OVERDUE" | "PAID" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PARTIAL" | "CONFIRMED" | "FAILED" | "REFUNDED";
export type PaymentMethod = "BANK_TRANSFER" | "CASH" | "OTHER";

export const BILL_STATUS_LABELS: Record<BillStatus, string> = {
  DRAFT: "Nháp",
  ISSUED: "Chờ thanh toán",
  OVERDUE: "Quá hạn",
  PAID: "Đã thanh toán đủ",
  CANCELLED: "Đã hủy",
};

export function billingNumber(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatBillingPeriod(period: string): string {
  const [year, month] = period.split("-");
  return `Tháng ${Number(month)}/${year}`;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  errors?: Array<{ message?: string }> | null;
  timestamp?: string;
  trace_id?: string | null;
}

export interface BillListItem {
  id: string;
  contract_id: string;
  resident_id: string;
  property_id: string;
  property_name: string;
  room_name: string;
  resident_name: string;
  bill_code: string;
  period: string;
  total_amount: number | string;
  paid_amount: number | string;
  remaining_amount: number | string;
  status: BillStatus;
  due_date: string;
  version: number;
  created_at: string;
}

export interface BillItem {
  id: string;
  item_type: "RENT" | "ELECTRICITY" | "WATER" | "SERVICE" | "SURCHARGE" | "DISCOUNT";
  description: string;
  quantity: number | string;
  unit_price: number | string;
  amount: number | string;
  metadata: Record<string, unknown>;
}

export interface BillingPayment {
  id: string;
  bill_id: string;
  amount: number | string;
  method: PaymentMethod;
  status: PaymentStatus;
  paid_at: string | null;
  confirmed_at: string | null;
  note: string | null;
  rejection_reason: string | null;
}

export interface BillDetail extends BillListItem {
  issued_at: string | null;
  paid_at: string | null;
  reviewed_at: string | null;
  items: BillItem[];
  payments: BillingPayment[];
  invoice: {
    id: string;
    invoice_number: string;
    status: "ISSUED" | "VOIDED";
    document_type: "RENT_STATEMENT";
    issued_at: string;
    voided_at: string | null;
  } | null;
  bank_transfer: {
    bank_bin: string;
    bank_account_number: string;
    bank_account_name: string;
    amount: number;
    reference: string;
  } | null;
}

export interface BillingSettings {
  property_id: string;
  electricity_unit_price: number | string | null;
  water_unit_price: number | string | null;
  service_amount: number | string;
  due_day: number;
  bank_bin: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
}

export interface PaymentListItem {
  id: string;
  bill_id: string;
  bill_code: string;
  property_id: string;
  property_name: string;
  room_name: string;
  resident_id: string;
  resident_name: string;
  amount: number | string;
  method: PaymentMethod;
  status: PaymentStatus;
  created_at: string;
  paid_at: string | null;
  confirmed_at: string | null;
  note: string | null;
  rejection_reason: string | null;
}

export interface BillingPage<T> {
  count: number;
  rows: T[];
  page: number;
  pageSize: number;
}

export interface BillingProperty {
  id: string;
  name: string;
  address_line?: string;
}

export const billingQueryKeys = {
  bills: ["/api/v1/bills"] as const,
  bill: (id: string) => ["/api/v1/bills", id] as const,
  payments: ["/api/v1/payments"] as const,
  settings: (propertyId: string) =>
    ["/api/v1/properties", propertyId, "billing-settings"] as const,
};

export function getBillingBills(
  params: {
    property_id?: string;
    period?: string;
    status?: BillStatus;
    page: number;
    pageSize: number;
  },
  signal?: AbortSignal,
) {
  return mainInstance<ApiEnvelope<BillingPage<BillListItem>>>({
    url: "/api/v1/bills",
    method: "GET",
    params,
    signal,
  });
}

export function getBillingBill(id: string, signal?: AbortSignal) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${id}`,
    method: "GET",
    signal,
  });
}

export function generateBillingBills(body: { property_id: string; period: string }) {
  return mainInstance<
    ApiEnvelope<{ created: number; skipped_existing: number; bills: BillListItem[] }>
  >({ url: "/api/v1/bills", method: "POST", data: body });
}

export function updateBillingDraft(
  id: string,
  body: {
    version: number;
    due_date: string;
    items: Array<{
      item_type: BillItem["item_type"];
      description: string;
      quantity: number;
      unit_price: number;
    }>;
  },
) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${id}`,
    method: "PUT",
    data: body,
  });
}

export function reviewBillingDraft(id: string, version: number) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${id}/review`,
    method: "POST",
    data: { version },
  });
}

export function issueBillingBill(id: string, version: number) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${id}/issue`,
    method: "POST",
    data: { version },
  });
}

export function reportBillingPayment(
  id: string,
  body: { amount: number; method: PaymentMethod; note?: string; idempotency_key: string },
) {
  return mainInstance<ApiEnvelope<BillingPayment>>({
    url: `/api/v1/bills/${id}/payments`,
    method: "POST",
    data: body,
  });
}

export function confirmBillingPayment(id: string) {
  return mainInstance<ApiEnvelope<BillingPayment>>({
    url: `/api/v1/payments/${id}/confirm`,
    method: "POST",
  });
}

export function rejectBillingPayment(id: string, reason: string) {
  return mainInstance<ApiEnvelope<BillingPayment>>({
    url: `/api/v1/payments/${id}/reject`,
    method: "POST",
    data: { reason },
  });
}

export function voidBillingStatement(id: string, reason: string) {
  return mainInstance<ApiEnvelope<BillDetail["invoice"]>>({
    url: `/api/v1/invoices/${id}/void`,
    method: "POST",
    data: { reason },
  });
}

export function reissueBillingStatement(billId: string) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${billId}/invoices`,
    method: "POST",
  });
}

export function getBillingSettings(propertyId: string, signal?: AbortSignal) {
  return mainInstance<ApiEnvelope<BillingSettings>>({
    url: `/api/v1/properties/${propertyId}/billing-settings`,
    method: "GET",
    signal,
  });
}

export function saveBillingSettings(propertyId: string, body: BillingSettings) {
  return mainInstance<ApiEnvelope<BillingSettings>>({
    url: `/api/v1/properties/${propertyId}/billing-settings`,
    method: "PUT",
    data: body,
  });
}

export function getBillingPayments(
  params: {
    property_id?: string;
    status?: PaymentStatus;
    method?: PaymentMethod;
    page: number;
    pageSize: number;
  },
  signal?: AbortSignal,
) {
  return mainInstance<ApiEnvelope<BillingPage<PaymentListItem>>>({
    url: "/api/v1/payments",
    method: "GET",
    params,
    signal,
  });
}

export function getBillingProperties(signal?: AbortSignal) {
  return mainInstance<
    ApiEnvelope<{ count: number; rows: BillingProperty[]; page: number; pageSize: number }>
  >({
    url: "/api/v1/properties",
    method: "GET",
    params: { page: 1, pageSize: 100, sortField: "name", sortOrder: "asc" },
    signal,
  });
}
