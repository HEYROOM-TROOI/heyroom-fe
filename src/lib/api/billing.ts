import { mainInstance } from "@/api/mutator/custom-instance";

export type BillStatus = "DRAFT" | "ISSUED" | "OVERDUE" | "PAID" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PARTIAL" | "CONFIRMED" | "FAILED" | "REFUNDED";
export type PaymentMethod = "BANK_TRANSFER" | "CASH" | "OTHER";
export type PaymentSource = "TENANT_REPORT" | "OWNER_RECORD" | "SEPAY";
export type TenantAckStatus = "PENDING" | "ACKNOWLEDGED" | "DISPUTED";
export type BillKind = "MONTHLY" | "MOVE_IN";

/** Two-way confirmation: after 3 days without an answer the record stays valid but is flagged. */
export const TENANT_ACK_GRACE_DAYS = 3;
export function tenantAckOverdue(payment: {
  tenant_ack_status: TenantAckStatus | null;
  confirmed_at: string | null;
}): boolean {
  if (payment.tenant_ack_status !== "PENDING" || !payment.confirmed_at) return false;
  return (
    Date.now() - new Date(payment.confirmed_at).getTime() > TENANT_ACK_GRACE_DAYS * 86_400_000
  );
}

/**
 * Bill status labels live in the `billing` namespace (`billing.status.<key>`)
 * and resolve with t() at render time (FE-I18N-01 §4.6 — enum values stay
 * stable API data).
 */
export const BILL_STATUS_LABEL_KEYS: Record<BillStatus, string> = {
  DRAFT: "status.DRAFT",
  ISSUED: "status.ISSUED",
  OVERDUE: "status.OVERDUE",
  PAID: "status.PAID",
  CANCELLED: "status.CANCELLED",
};

export function getBillStatusLabel(status: string, t: (key: string) => string): string {
  const key = BILL_STATUS_LABEL_KEYS[status as BillStatus];
  return key ? t(key) : status;
}

export function billingNumber(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Sum of PENDING payment reports that already reserved part of the bill. */
export function billPendingReportAmount(bill: {
  payments: Array<{ status: PaymentStatus; amount: number | string }>;
}): number {
  return bill.payments
    .filter((payment) => payment.status === "PENDING")
    .reduce((sum, payment) => sum + billingNumber(payment.amount), 0);
}

/**
 * D-B06-02: the amount still reportable on this bill. A PENDING report does
 * not reduce the confirmed balance but does reserve it — the BE rejects a new
 * report above `remaining_amount - pending`, so the form default and cap must
 * use the same value. Manager-recorded receipts skip the pending reservation
 * (they are actual receipts, not reports).
 */
export function billReportableAmount(
  bill: {
    remaining_amount: number | string;
    payments: Array<{ status: PaymentStatus; amount: number | string }>;
  },
  options: { reservePending: boolean },
): number {
  const remaining = Math.max(0, billingNumber(bill.remaining_amount));
  if (!options.reservePending) return remaining;
  return Math.max(0, remaining - billPendingReportAmount(bill));
}

/** `period` is `yyyy-mm`; the localized label key is `billing.common.periodMonth`. */
export function formatBillingPeriod(
  period: string,
  t: (key: string, values?: Record<string, unknown>) => string,
): string {
  const [year, month] = period.split("-");
  return t("common.periodMonth", { month: Number(month), year });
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
  kind: BillKind;
}

export interface BillItem {
  id: string;
  item_type:
    | "RENT"
    | "ELECTRICITY"
    | "WATER"
    | "SERVICE"
    | "SURCHARGE"
    | "DISCOUNT"
    | "DEPOSIT";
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
  created_at: string;
  note: string | null;
  rejection_reason: string | null;
  source: PaymentSource;
  receipt_number: string | null;
  tenant_ack_status: TenantAckStatus | null;
  tenant_ack_at: string | null;
  tenant_ack_note: string | null;
  evidence_file_id: string | null;
  provider: string | null;
  provider_reference: string | null;
}

export interface BillDetail extends BillListItem {
  issued_at: string | null;
  paid_at: string | null;
  reviewed_at: string | null;
  settlement_deferred_at: string | null;
  settlement_deferred_reason: string | null;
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
  payment_account_id?: string | null;
  billing_day?: number;
  auto_generate?: boolean;
  auto_issue?: boolean;
  water_mode?: "METER" | "PER_PERSON";
  reading_reminder_days?: number;
  last_auto_period?: string | null;
  fee_items?: FeeItem[];
}

/** Recurring fee of a property: multiplied by 1 room, the contract's people or its vehicles. */
export interface FeeItem {
  id?: string | null;
  name: string;
  unit: "ROOM" | "PERSON" | "VEHICLE";
  unit_price: number;
  is_active: boolean;
}

export function runPropertyBilling(propertyId: string, period?: string) {
  return mainInstance<
    ApiEnvelope<{
      period: string;
      created: number;
      skipped_existing: number;
      issued: number;
      waiting: number;
      auto_issue: boolean;
    }>
  >({
    url: `/api/v1/properties/${propertyId}/billing-run`,
    method: "POST",
    data: period ? { period } : {},
  });
}

export function setContractOccupancy(
  contractId: string,
  body: { occupant_count: number; vehicle_count: number },
) {
  return mainInstance<ApiEnvelope<{ id: string }>>({
    url: `/api/v1/contracts/${contractId}/occupancy`,
    method: "PATCH",
    data: body,
  });
}

/** "Tài khoản nhận tiền": an owner's receiving bank account, linked to properties. */
export interface PaymentAccount {
  id: string;
  bank_bin: string;
  account_number: string;
  account_name: string;
  label: string | null;
  is_default: boolean;
  properties: Array<{ id: string; name: string }>;
  owner_id?: string;
  owner_name?: string | null;
  owner_email?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentAccountInput {
  bank_bin: string;
  account_number: string;
  account_name: string;
  label?: string | null;
  is_default?: boolean;
}

export interface PaymentListItem {
  id: string;
  bill_id: string;
  bill_code: string;
  bill_kind: BillKind;
  period: string;
  property_id: string;
  property_name: string;
  room_name: string;
  resident_id: string;
  resident_name: string;
  owner_name: string | null;
  amount: number | string;
  method: PaymentMethod;
  status: PaymentStatus;
  source: PaymentSource;
  receipt_number: string | null;
  tenant_ack_status: TenantAckStatus | null;
  tenant_ack_at: string | null;
  evidence_file_id: string | null;
  provider_reference: string | null;
  /** Receiving account masked to the last 4 digits. */
  destination_account: string | null;
  created_at: string;
  paid_at: string | null;
  confirmed_at: string | null;
  note: string | null;
  rejection_reason: string | null;
}

export interface PaymentLedgerSummary {
  confirmed_total: number;
  confirmed_count: number;
  pending_total: number;
  pending_count: number;
  cash_total: number;
  transfer_total: number;
  disputed_count: number;
}

export interface PaymentDetail extends PaymentListItem {
  resident_phone: string | null;
  destination: { bank_bin: string; account_number: string; account_name: string } | null;
  created_by_name: string | null;
  confirmed_by_name: string | null;
  tenant_ack_note: string | null;
  sepay: {
    transaction_id: string;
    account_number: string | null;
    content: string | null;
    reference: string | null;
    bank: string | null;
    transaction_date: string | null;
  } | null;
  events: Array<{ event_type: string; created_at: string; actor_name: string | null }>;
}

export interface LedgerFilters {
  property_id?: string;
  status?: PaymentStatus;
  method?: PaymentMethod;
  source?: PaymentSource;
  kind?: BillKind;
  from?: string;
  to?: string;
  q?: string;
}

export interface SepayStatus {
  connected: boolean;
  status: "ACTIVE" | "ERROR" | null;
  token_hint: string | null;
  last_synced_at: string | null;
  last_error: string | null;
  created_at: string | null;
  matched_count: number;
  unmatched_count: number;
}

export interface SepayTransaction {
  id: string;
  external_id: string | null;
  gateway: string | null;
  transaction_date: string | null;
  account_number: string | null;
  transfer_amount: number;
  content: string | null;
  reference_code: string | null;
  processing_status: "RECEIVED" | "MATCHED" | "IGNORED" | "FAILED";
  match_reason: string | null;
  matched_bill_id: string | null;
  matched_payment_id: string | null;
  bill_code: string | null;
  receipt_number: string | null;
  created_at: string;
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
  paymentAccounts: ["/api/v1/payment-accounts"] as const,
};

export function getPaymentAccounts(signal?: AbortSignal) {
  return mainInstance<
    ApiEnvelope<{
      rows: PaymentAccount[];
      unlinked_properties: Array<{ id: string; name: string }>;
    }>
  >({ url: "/api/v1/payment-accounts", method: "GET", signal });
}

export function savePaymentAccount(body: PaymentAccountInput, id?: string) {
  return mainInstance<ApiEnvelope<PaymentAccount>>({
    url: id ? `/api/v1/payment-accounts/${id}` : "/api/v1/payment-accounts",
    method: id ? "PUT" : "POST",
    data: body,
  });
}

export function deletePaymentAccount(id: string) {
  return mainInstance<ApiEnvelope<{ id: string; deleted: boolean }>>({
    url: `/api/v1/payment-accounts/${id}`,
    method: "DELETE",
  });
}

/** VietQR preview of a receiving account (no amount: the tenant's bill adds it). */
export function accountQrUrl(
  account: Pick<PaymentAccount, "bank_bin" | "account_number" | "account_name">,
) {
  const query = new URLSearchParams({ accountName: account.account_name });
  return `https://img.vietqr.io/image/${encodeURIComponent(account.bank_bin)}-${encodeURIComponent(account.account_number)}-compact2.png?${query.toString()}`;
}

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
  body: {
    amount: number;
    method: PaymentMethod;
    note?: string;
    idempotency_key: string;
    evidence_file_id?: string | null;
  },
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

/** VietQR image URL built from the bill's bank_transfer payload (BE supplies all fields). */
export function qrImageUrl(bill: BillDetail): string | null {
  const transfer = bill.bank_transfer;
  if (!transfer) return null;
  // ponytail: BE bank_transfer.amount is pending-agnostic (it mirrors the
  // confirmed remaining_amount), so the FE reserves PENDING reports — keeps
  // the QR from inviting a double payment. Upgrade path: BE sends the
  // reserved amount itself and this fallback stays correct.
  const reportable = billReportableAmount(bill, { reservePending: true });
  if (reportable <= 0) return null;
  const query = new URLSearchParams({
    amount: String(reportable),
    addInfo: transfer.reference,
    accountName: transfer.bank_account_name,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(transfer.bank_bin)}-${encodeURIComponent(transfer.bank_account_number)}-compact2.png?${query.toString()}`;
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
  params: LedgerFilters & { page: number; pageSize: number },
  signal?: AbortSignal,
) {
  return mainInstance<
    ApiEnvelope<BillingPage<PaymentListItem> & { summary: PaymentLedgerSummary }>
  >({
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

export function getBillingPayment(id: string, signal?: AbortSignal) {
  return mainInstance<ApiEnvelope<PaymentDetail>>({
    url: `/api/v1/payments/${id}`,
    method: "GET",
    signal,
  });
}

/** Up to 5000 ledger rows for the spreadsheet export (audited by the backend). */
export function exportBillingPayments(params: LedgerFilters) {
  return mainInstance<
    ApiEnvelope<BillingPage<PaymentListItem> & { summary: PaymentLedgerSummary }>
  >({ url: "/api/v1/payment-ledger/export", method: "GET", params });
}

export function acknowledgeBillingPayment(
  id: string,
  body: { decision: "ACKNOWLEDGE" | "DISPUTE"; note?: string },
) {
  return mainInstance<ApiEnvelope<BillingPayment>>({
    url: `/api/v1/payments/${id}/acknowledge`,
    method: "POST",
    data: body,
  });
}

export function withdrawBillingPayment(id: string, reason: string) {
  return mainInstance<ApiEnvelope<BillingPayment>>({
    url: `/api/v1/payments/${id}/withdraw`,
    method: "POST",
    data: { reason },
  });
}

export function createMoveInBill(
  contractId: string,
  body: {
    due_date: string;
    extra_items: Array<{
      item_type: "SERVICE" | "SURCHARGE" | "DISCOUNT";
      description: string;
      amount: number;
    }>;
  },
) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/contracts/${contractId}/move-in-bill`,
    method: "POST",
    data: body,
  });
}

export function deferMoveInBill(billId: string, reason: string) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${billId}/defer`,
    method: "POST",
    data: { reason },
  });
}

export function cancelMoveInBill(billId: string) {
  return mainInstance<ApiEnvelope<BillDetail>>({
    url: `/api/v1/bills/${billId}/cancel`,
    method: "POST",
  });
}

export const sepayQueryKey = ["/api/v1/payment-integrations/sepay"] as const;

export function getSepayStatus(signal?: AbortSignal) {
  return mainInstance<ApiEnvelope<SepayStatus>>({
    url: "/api/v1/payment-integrations/sepay",
    method: "GET",
    signal,
  });
}

export function connectSepay(token: string) {
  return mainInstance<ApiEnvelope<SepayStatus>>({
    url: "/api/v1/payment-integrations/sepay",
    method: "PUT",
    data: { token },
  });
}

export function disconnectSepay() {
  return mainInstance<ApiEnvelope<SepayStatus>>({
    url: "/api/v1/payment-integrations/sepay",
    method: "DELETE",
  });
}

export function syncSepay() {
  return mainInstance<ApiEnvelope<SepayStatus>>({
    url: "/api/v1/payment-integrations/sepay/sync",
    method: "POST",
  });
}

export function getSepayTransactions(unmatched: boolean, signal?: AbortSignal) {
  return mainInstance<ApiEnvelope<{ rows: SepayTransaction[] }>>({
    url: "/api/v1/payment-integrations/sepay/transactions",
    method: "GET",
    params: { unmatched: String(unmatched) },
    signal,
  });
}

/** VietQR image for an arbitrary amount (move-in bills, partial payments). */
export function vietQrUrl(
  transfer: NonNullable<BillDetail["bank_transfer"]>,
  amount: number,
): string {
  const query = new URLSearchParams({
    amount: String(amount),
    addInfo: transfer.reference,
    accountName: transfer.bank_account_name,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(transfer.bank_bin)}-${encodeURIComponent(transfer.bank_account_number)}-compact2.png?${query.toString()}`;
}
