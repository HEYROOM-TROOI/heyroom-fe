import { mainInstance } from "@/api/mutator/custom-instance";

/** Money HeyRoom owes back: the payee declares an account, an admin transfers by hand, the payee confirms. */
export type RefundStatus = "AWAITING_ACCOUNT" | "READY" | "SENT" | "DONE";
export type RefundReason =
  | "REJECTED"
  | "WITHDRAWN"
  | "OVERPAID"
  | "LATE"
  | "DUPLICATE"
  | "SHORT"
  | "OTHER";

export interface PlatformRefund {
  id: string;
  code: string;
  reason: RefundReason;
  amount: number;
  status: RefundStatus;
  payment_code: string | null;
  legal_name: string | null;
  bank_bin: string | null;
  account_number: string | null;
  account_name: string | null;
  account_declared_at: string | null;
  reference: string | null;
  proof_file_id: string | null;
  sent_at: string | null;
  issue_note: string | null;
  completed_at: string | null;
  created_at: string;
  due_at: string | null;
  auto_confirm_at: string | null;
}

export interface PlatformRefundAdmin extends PlatformRefund {
  payee: { id: string; name: string | null; email: string; phone: string | null };
  overdue: boolean;
  name_matches: boolean | null;
  transfer: {
    bank_bin: string;
    account_number: string;
    account_name: string;
    amount: number;
    content: string;
  } | null;
}

export type RefundAction =
  | { action: "ACCOUNT"; bank_bin: string; account_number: string; account_name: string }
  | {
      action: "SENT";
      reference: string;
      proof_file_id?: string | null;
      confirm_name_mismatch?: boolean;
    }
  | { action: "CONFIRM"; received: boolean; note?: string };

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}
const base = "/api/v1/platform-refunds";

export const refundKeys = { all: [base] as const, mine: [base, "me"] as const };

export const getMyRefunds = () =>
  mainInstance<Envelope<PlatformRefund[]>>({ url: `${base}/me`, method: "GET" });

export const listRefunds = (status?: RefundStatus) =>
  mainInstance<
    Envelope<{
      rows: PlatformRefundAdmin[];
      count: number;
      summary: { awaiting_account: number; ready: number; sent: number; owed_amount: number };
    }>
  >({ url: base, method: "GET", params: { pageSize: 100, ...(status ? { status } : {}) } });

export const createRefund = (data: { transaction_id: string; payer_email?: string | null }) =>
  mainInstance<Envelope<{ id: string }>>({ url: base, method: "POST", data });

export const transitionRefund = (id: string, data: RefundAction) =>
  mainInstance<Envelope<PlatformRefund>>({
    url: `${base}/${id}/transition`,
    method: "POST",
    data,
  });
