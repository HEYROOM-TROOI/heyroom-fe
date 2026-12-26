import { mainInstance } from "@/api/mutator/custom-instance";

interface Envelope<T> {
  success: boolean;
  data?: T | null;
}

export interface PlatformFinanceOverview {
  config: {
    enabled: boolean;
    auth_method: "hmac_sha256" | "api_key";
    webhook_secret_set: boolean;
    webhook_api_key_set: boolean;
    api_token_set: boolean;
    webhook_url: string;
    payee: {
      bank_bin: string;
      bank_code: string;
      account_number: string;
      account_name: string;
    } | null;
  };
  stats: {
    in_month: number;
    matched_month: number;
    matched: number;
    unmatched: number;
    pending_orders: number;
    pending_amount: number;
  };
  webhook: {
    last_at: string | null;
    count: number;
    rejected_24h: number;
    last_rejected_at: string | null;
  };
  poll: { at: string; ok: boolean; fetched: number; error?: string } | null;
}

export interface PlatformTransaction {
  id: string;
  external_id: string;
  source: "WEBHOOK" | "POLL" | "MANUAL" | null;
  gateway: string | null;
  transaction_date: string | null;
  account_number: string | null;
  transfer_type: "IN" | "OUT" | null;
  amount: number;
  content: string | null;
  reference_code: string | null;
  processing_status: "RECEIVED" | "MATCHED" | "IGNORED" | "FAILED";
  match_reason: string | null;
  created_at: string;
  payment_code: string | null;
  refund_code: string | null;
  receipt_number: string | null;
  purpose: string | null;
  plan_code: string | null;
  payer_name: string | null;
  payer_email: string | null;
}

export const platformFinanceKeys = {
  overview: ["/api/v1/platform-finance"] as const,
  transactions: (status: string, page: number) =>
    ["/api/v1/platform-finance/transactions", status, page] as const,
};

export const getPlatformFinance = () =>
  mainInstance<Envelope<PlatformFinanceOverview>>({
    url: "/api/v1/platform-finance",
    method: "GET",
  });

export const listPlatformTransactions = (params: {
  status?: string;
  page: number;
  pageSize: number;
}) =>
  mainInstance<
    Envelope<{ count: number; rows: PlatformTransaction[]; page: number; pageSize: number }>
  >({
    url: "/api/v1/platform-finance/transactions",
    method: "GET",
    params: {
      page: params.page,
      pageSize: params.pageSize,
      ...(params.status ? { status: params.status } : {}),
    },
  });

export const syncPlatformSepay = () =>
  mainInstance<Envelope<{ fetched: number }>>({
    url: "/api/v1/platform-finance/sync",
    method: "POST",
  });

export const matchPlatformTransaction = (id: string, paymentCode: string) =>
  mainInstance<Envelope<{ matched: boolean }>>({
    url: `/api/v1/platform-finance/transactions/${id}/match`,
    method: "POST",
    data: { payment_code: paymentCode },
  });
