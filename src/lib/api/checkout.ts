import { useQuery } from "@tanstack/react-query";
import { mainInstance } from "@/api/mutator/custom-instance";

/** PENDING → ACCEPTED → HANDED_OVER → STATEMENT_SENT (⇄ DISPUTED) → REFUND_DUE → REFUND_SENT → COMPLETED; REJECTED / CANCELLED. */
export type CheckoutStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED"
  | "HANDED_OVER"
  | "STATEMENT_SENT"
  | "DISPUTED"
  | "REFUND_DUE"
  | "REFUND_SENT"
  | "COMPLETED";

export type DeductionType =
  | "UNPAID_BILLS"
  | "UTILITY"
  | "RENT"
  | "DAMAGE"
  | "CLEANING"
  | "FORFEIT"
  | "OTHER";
export interface Deduction {
  type: DeductionType;
  label: string;
  amount: number;
  photo_ids?: string[];
}
export interface HandoverItem {
  name: string;
  condition: "OK" | "DAMAGED" | "MISSING";
  note?: string | null;
  photo_ids?: string[];
}

export interface CheckoutRequest {
  id: string;
  contract_id: string;
  property_id: string;
  room_id: string;
  status: CheckoutStatus;
  initiated_by_role: "TENANT" | "OWNER";
  requested_move_out_date: string;
  notice_days: number;
  short_notice: boolean;
  early_termination: boolean;
  reason: string | null;
  review_note: string | null;
  room_name: string | null;
  property_name: string | null;
  resident_name: string | null;
  contract_number: string | null;
  contract_start_date: string | null;
  contract_end_date: string | null;
  monthly_rent: number | null;
  contract_deposit: number | null;
  handover_date: string | null;
  handover_note: string | null;
  handover: {
    items: HandoverItem[];
    photo_ids: string[];
    meters: { electricity: number | null; water: number | null; source: string };
    keys_returned: boolean;
  } | null;
  deposit_amount: number | null;
  outstanding_amount: number | null;
  deductions: Deduction[];
  deposit_refund_amount: number | null;
  tenant_owes_amount: number | null;
  settlement_note: string | null;
  statement_sent_at: string | null;
  response_due_at: string | null;
  tenant_response: "ACCEPTED" | "DISPUTED" | "AUTO_ACCEPTED" | null;
  tenant_response_at: string | null;
  tenant_response_note: string | null;
  refund_due_date: string | null;
  refund_bank_bin: string | null;
  refund_account_number: string | null;
  refund_account_name: string | null;
  refund_paid_at: string | null;
  refund_reference: string | null;
  refund_proof_file_id: string | null;
  refund_received_at: string | null;
  refund_issue_note: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface CheckoutDetail extends CheckoutRequest {
  viewer: "tenant" | "owner" | "staff" | "admin";
  deposit_held: number;
  unpaid_bills: Array<{
    id: string;
    bill_code: string;
    period: string | null;
    kind: string;
    remaining: number;
  }>;
  outstanding_preview: number;
  forfeit_suggested: boolean;
  utility_hint: Record<
    "electricity" | "water",
    {
      last_reading: { reading_value: number; period: string } | null;
      unit_price: number | null;
    }
  >;
  refund_transfer: {
    bank_bin: string;
    account_number: string;
    account_name: string;
    amount: number;
    content: string;
  } | null;
  response_overdue: boolean;
  refund_overdue: boolean;
}

export type CheckoutAction =
  | { action: "ACCEPT"; note?: string }
  | { action: "REJECT"; note: string }
  | { action: "CANCEL" }
  | {
      action: "HANDOVER";
      handover_date: string;
      items: HandoverItem[];
      photo_ids?: string[];
      meters?: { electricity?: number | null; water?: number | null };
      keys_returned: boolean;
      note?: string;
    }
  | { action: "STATEMENT"; deductions: Deduction[]; note?: string }
  | { action: "RESPOND"; decision: "ACCEPT" | "DISPUTE"; note?: string }
  | {
      action: "REFUND_ACCOUNT";
      bank_bin: string;
      account_number: string;
      account_name: string;
    }
  | { action: "REFUND_PAID"; reference?: string; proof_file_id?: string | null }
  | { action: "REFUND_CONFIRM"; received: boolean; note?: string };

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

export const checkoutKeys = {
  list: ["/api/v1/room-checkout-requests"] as const,
  detail: (id: string) => ["/api/v1/room-checkout-requests", id] as const,
};

export function useCheckoutList(
  params: { status?: string; refunds?: boolean; pageSize?: number } = {},
) {
  return useQuery({
    queryKey: [...checkoutKeys.list, params],
    queryFn: () =>
      mainInstance<Envelope<{ count: number; rows: CheckoutRequest[] }>>({
        url: "/api/v1/room-checkout-requests",
        method: "GET",
        params: {
          page: 1,
          pageSize: params.pageSize ?? 100,
          ...(params.status ? { status: params.status } : {}),
          ...(params.refunds ? { refunds: "true" } : {}),
        },
      }),
  });
}

export function useCheckout(id: string) {
  return useQuery({
    queryKey: checkoutKeys.detail(id),
    queryFn: () =>
      mainInstance<Envelope<CheckoutDetail>>({
        url: `/api/v1/room-checkout-requests/${id}`,
        method: "GET",
      }),
    refetchInterval: (q) =>
      ["STATEMENT_SENT", "REFUND_SENT", "REFUND_DUE"].includes(
        q.state.data?.data?.status ?? "",
      )
        ? 20_000
        : false,
  });
}

export function createCheckout(data: {
  contract_id: string;
  requested_move_out_date: string;
  reason?: string | null;
}) {
  return mainInstance<Envelope<CheckoutDetail>>({
    url: "/api/v1/room-checkout-requests",
    method: "POST",
    data,
  });
}

export function transitionCheckout(id: string, data: CheckoutAction) {
  return mainInstance<Envelope<CheckoutDetail>>({
    url: `/api/v1/room-checkout-requests/${id}/transition`,
    method: "POST",
    data,
  });
}

export const CHECKOUT_STATUS_VARIANT: Record<
  CheckoutStatus,
  "warning" | "success" | "danger" | "default" | "info"
> = {
  PENDING: "warning",
  ACCEPTED: "info",
  REJECTED: "danger",
  CANCELLED: "default",
  HANDED_OVER: "info",
  STATEMENT_SENT: "warning",
  DISPUTED: "danger",
  REFUND_DUE: "warning",
  REFUND_SENT: "info",
  COMPLETED: "success",
};
