import { mainInstance } from "@/api/mutator/custom-instance";

/** DRAFT (plan chosen, agreement unsigned) → AWAITING_PAYMENT → PENDING (review) → APPROVED / REJECTED; WITHDRAWN. */
export type OwnerApplicationStatus =
  | "DRAFT"
  | "AWAITING_PAYMENT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN";

export interface OwnerApplication {
  id: string;
  user_id: string;
  contact_phone: string;
  city: string | null;
  property_count: number | null;
  message: string | null;
  status: OwnerApplicationStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  plan_code?: string | null;
  voucher_code?: string | null;
  period_months?: number | null;
  amount?: string | number | null;
  submitted_at?: string | null;
}

export interface OwnerApplicationAdminRow extends OwnerApplication {
  applicant?: {
    email: string;
    first_name: string | null;
    last_name: string | null;
    phone?: string | null;
  } | null;
  legal_name?: string | null;
  legal_id_number?: string | null;
  legal_complete?: boolean | null;
  plan_name?: string | null;
  plan_room_limit?: number | null;
  agreement?: {
    agreement_number: string;
    status: AgreementStatus;
    owner_signed_at: string | null;
    platform_signed_at: string | null;
  } | null;
  payment?: {
    code: string;
    status: PlatformPaymentStatus;
    amount: string | number;
    paid_at: string | null;
    receipt_number: string | null;
  } | null;
}

export interface ServicePlan {
  code: string;
  name: string;
  description: string | null;
  room_limit: number;
  monthly_price: number;
  features: string[];
  sort_order: number;
  is_active: boolean;
  prices?: Array<{ period_months: number; amount: number; discount?: number }>;
  tagline?: string | null;
  badge?: string | null;
  is_featured?: boolean;
  cta_label?: string | null;
}

export type ServicePlanInput = Pick<
  ServicePlan,
  | "name"
  | "description"
  | "room_limit"
  | "monthly_price"
  | "features"
  | "is_active"
  | "tagline"
  | "badge"
  | "is_featured"
  | "cta_label"
>;

export type AgreementStatus = "PENDING_OWNER" | "SIGNED_BY_OWNER" | "EXECUTED" | "CANCELLED";
export type PlatformPaymentStatus =
  | "PENDING"
  | "PAID"
  | "CANCELLED"
  | "REFUND_REQUIRED"
  | "REFUNDED";

export interface PlanSnapshot {
  code: string;
  name: string;
  room_limit: number;
  period_months: number | null;
  monthly_price: number;
  amount: number;
  list_amount?: number;
  discount_amount?: number;
  voucher_code?: string | null;
}

export interface PlatformPayment {
  id: string;
  code: string;
  purpose: "ONBOARDING" | "RENEWAL";
  plan_code: string;
  period_months: number;
  amount: number;
  list_amount: number;
  discount_amount: number;
  voucher_code: string | null;
  status: PlatformPaymentStatus;
  paid_at: string | null;
  paid_amount: number | null;
  receipt_number: string | null;
  refund_note: string | null;
  created_at: string;
  expires_at: string;
  transfer: {
    bank_bin: string;
    bank_code: string;
    account_number: string;
    account_name: string;
    amount: number;
    content: string;
  } | null;
}

export interface OwnerOnboardingState {
  legal: { complete: boolean; missing_fields: string[] };
  application: OwnerApplication | null;
  agreement: {
    id: string;
    agreement_number: string;
    status: AgreementStatus;
    template_version: string;
    plan: PlanSnapshot;
    document_sha256: string;
    owner_signed_at: string | null;
    platform_signed_at: string | null;
  } | null;
  payment: PlatformPayment | null;
  plans: ServicePlan[];
}

export interface ServiceAgreementDocument {
  id: string;
  agreement_number: string;
  status: AgreementStatus;
  title: string;
  content: string;
  place_and_date: string;
  document_sha256: string;
  template_version: string;
  owner_signed_at: string | null;
  platform_signed_at: string | null;
  plan: PlanSnapshot;
  signatures: {
    left: string;
    right: string;
    left_name: string | null;
    right_name: string | null;
    left_image: string | null;
    right_image: string | null;
    left_signed_at: string | null;
    right_signed_at: string | null;
  };
}

export interface OwnerApplicationEnvelope<T> {
  success: boolean;
  data?: T | null;
  errors?: unknown[] | null;
}

export interface OwnerApplicationList {
  count: number;
  rows: OwnerApplicationAdminRow[];
  page: number;
  pageSize: number;
}

export const ONBOARDING_QUERY_KEY = ["/api/v1/owner-applications/me"] as const;

export function getMyOwnerApplication() {
  return mainInstance<OwnerApplicationEnvelope<OwnerOnboardingState>>({
    url: "/api/v1/owner-applications/me",
    method: "GET",
  });
}

export function saveOwnerApplication(data: {
  plan_code: string;
  period_months?: number | null;
  voucher_code?: string | null;
  contact_phone: string;
  city?: string | null;
  property_count?: number | null;
  message?: string | null;
}) {
  return mainInstance<OwnerApplicationEnvelope<OwnerOnboardingState>>({
    url: "/api/v1/owner-applications",
    method: "POST",
    data,
  });
}

export function withdrawOwnerApplication() {
  return mainInstance<OwnerApplicationEnvelope<OwnerOnboardingState>>({
    url: "/api/v1/owner-applications/me",
    method: "DELETE",
  });
}

export function getServiceAgreement(applicationId?: string) {
  return mainInstance<OwnerApplicationEnvelope<ServiceAgreementDocument>>({
    url: applicationId
      ? `/api/v1/owner-applications/${applicationId}/agreement`
      : "/api/v1/owner-applications/me/agreement",
    method: "GET",
  });
}

export function signServiceAgreement(data: {
  document_sha256: string;
  consent: true;
  signature_image?: string | null;
}) {
  return mainInstance<OwnerApplicationEnvelope<OwnerOnboardingState>>({
    url: "/api/v1/owner-applications/me/agreement/sign",
    method: "POST",
    data,
  });
}

export function checkOnboardingPayment() {
  return mainInstance<OwnerApplicationEnvelope<OwnerOnboardingState>>({
    url: "/api/v1/owner-applications/me/payment/check",
    method: "POST",
  });
}

export function listOwnerApplications(params?: {
  page?: number;
  pageSize?: number;
  status?: OwnerApplicationStatus;
}) {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplicationList>>({
    url: "/api/v1/owner-applications",
    method: "GET",
    params,
  });
}

export function reviewOwnerApplication(
  id: string,
  data: {
    decision: "APPROVED" | "REJECTED";
    review_note?: string | null;
    document_sha256?: string;
    signature_image?: string | null;
  },
) {
  return mainInstance<OwnerApplicationEnvelope<OwnerApplication>>({
    url: `/api/v1/owner-applications/${id}/review`,
    method: "POST",
    data,
  });
}

export interface SubscriptionState {
  current: {
    status: "ACTIVE" | "EXPIRED" | "NONE";
    plan_code: string;
    room_limit: number;
    starts_on: string | null;
    ends_on: string | null;
    source: string | null;
    latest_end: string | null;
    rooms_used: number;
  };
  plans: ServicePlan[];
  pending: PlatformPayment | null;
  payments: PlatformPayment[];
  subscriptions: Array<{
    id: string;
    plan_code: string;
    room_limit: number;
    period_months: number | null;
    amount: number;
    starts_on: string;
    ends_on: string | null;
    source: string;
  }>;
}

export const SUBSCRIPTION_QUERY_KEY = ["/api/v1/subscriptions/me"] as const;

export function getMySubscription() {
  return mainInstance<OwnerApplicationEnvelope<SubscriptionState>>({
    url: "/api/v1/subscriptions/me",
    method: "GET",
  });
}

export function renewSubscription(data: {
  plan_code: string;
  period_months: number;
  voucher_code?: string | null;
}) {
  return mainInstance<
    OwnerApplicationEnvelope<{
      quote: {
        plan: { code: string; name: string; room_limit: number };
        period_months: number;
        amount: number;
        starts_on: string;
        ends_on: string;
        upgrade: boolean;
      };
      payment: PlatformPayment | null;
    }>
  >({ url: "/api/v1/subscriptions/me/renew", method: "POST", data });
}

export function getServicePlans(includeInactive = false) {
  return mainInstance<OwnerApplicationEnvelope<ServicePlan[]>>({
    url: "/api/v1/service-plans",
    method: "GET",
    ...(includeInactive ? { params: { include_inactive: "true" } } : {}),
  });
}

export function createServicePlan(data: ServicePlanInput & { code: string }) {
  return mainInstance<OwnerApplicationEnvelope<ServicePlan>>({
    url: "/api/v1/service-plans",
    method: "POST",
    data,
  });
}

export function deleteServicePlan(code: string) {
  return mainInstance<OwnerApplicationEnvelope<{ code: string }>>({
    url: `/api/v1/service-plans/${code}`,
    method: "DELETE",
  });
}

export function reorderServicePlans(codes: string[]) {
  return mainInstance<OwnerApplicationEnvelope<ServicePlan[]>>({
    url: "/api/v1/service-plans/reorder",
    method: "POST",
    data: { codes },
  });
}

export function updateServicePlan(code: string, data: ServicePlanInput) {
  return mainInstance<OwnerApplicationEnvelope<ServicePlan>>({
    url: `/api/v1/service-plans/${code}`,
    method: "PUT",
    data,
  });
}

export interface PlatformLedger {
  rows: Array<
    PlatformPayment & {
      owner_id: string;
      owner_name: string | null;
      owner_email: string;
      gateway: string | null;
      external_id: string | null;
    }
  >;
  count: number;
  page: number;
  pageSize: number;
  summary: { paid_total: number; month_total: number; refund_due: number };
  payee: {
    bank_bin: string;
    bank_code: string;
    account_number: string;
    account_name: string;
  } | null;
}

export function getPlatformPayments(params: {
  page?: number;
  pageSize?: number;
  status?: PlatformPaymentStatus;
}) {
  return mainInstance<OwnerApplicationEnvelope<PlatformLedger>>({
    url: "/api/v1/platform-payments",
    method: "GET",
    params,
  });
}

export function refundPlatformPayment(id: string, note: string) {
  return mainInstance<OwnerApplicationEnvelope<PlatformPayment>>({
    url: `/api/v1/platform-payments/${id}/refund`,
    method: "POST",
    data: { note },
  });
}

/** VietQR image for a plan fee: amount and code are fixed so the transfer settles automatically. */
export function platformQrUrl(transfer: NonNullable<PlatformPayment["transfer"]>) {
  const query = new URLSearchParams({
    amount: String(transfer.amount),
    addInfo: transfer.content,
    accountName: transfer.account_name,
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(transfer.bank_bin)}-${encodeURIComponent(transfer.account_number)}-compact2.png?${query.toString()}`;
}
