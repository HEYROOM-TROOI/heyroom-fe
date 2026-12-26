"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownLeft,
  CheckCircle2,
  Copy,
  Download,
  Landmark,
  Link2,
  Undo2,
  RefreshCw,
  ShieldCheck,
  Webhook,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RefundQueue } from "@/components/payments/RefundQueue";
import { bankName } from "@/lib/banks";
import { createRefund, refundKeys } from "@/lib/api/platform-refunds";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  getPlatformFinance,
  listPlatformTransactions,
  matchPlatformTransaction,
  platformFinanceKeys,
  syncPlatformSepay,
  type PlatformTransaction,
} from "@/lib/api/platform-finance";

const TABS = ["", "UNMATCHED", "MATCHED"] as const;
/** Static VietQR (no amount): payers type the amount and their HRP order code. */
const accountQr = (payee: {
  bank_bin: string;
  account_number: string;
  account_name: string;
}) =>
  `https://img.vietqr.io/image/${encodeURIComponent(payee.bank_bin)}-${encodeURIComponent(payee.account_number)}-compact2.png?${new URLSearchParams({ accountName: payee.account_name })}`;
const PAGE_SIZE = 20;

/** Admin: HeyRoom's own receiving account — VietQR, SePay connection health and every transfer in. */
export default function PlatformFinancePage() {
  const t = useTranslations("billing.platformFinance");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]>("");
  const [page, setPage] = useState(1);
  const [matching, setMatching] = useState<PlatformTransaction | null>(null);
  const [refunding, setRefunding] = useState<PlatformTransaction | null>(null);
  const overview = useQuery({
    queryKey: platformFinanceKeys.overview,
    queryFn: getPlatformFinance,
    refetchInterval: 30_000,
  });
  const list = useQuery({
    queryKey: platformFinanceKeys.transactions(tab, page),
    queryFn: () =>
      listPlatformTransactions({ status: tab || undefined, page, pageSize: PAGE_SIZE }),
    refetchInterval: 30_000,
  });
  const sync = useMutation({
    mutationFn: syncPlatformSepay,
    onSuccess: async (response) => {
      toast.success(t("syncDone", { count: response.data?.fetched ?? 0 }));
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/platform-finance"] });
      await queryClient.invalidateQueries({
        queryKey: ["/api/v1/platform-finance/transactions"],
      });
    },
    onError: (error) => toast.apiError(error, t("syncError")),
  });
  const data = overview.data?.data;
  const rows = list.data?.data?.rows ?? [];
  const total = list.data?.data?.count ?? 0;
  const copy = (value: string) =>
    void navigator.clipboard.writeText(value).then(() => toast.success(t("copied")));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            leftIcon={<RefreshCw className={cn("size-4", sync.isPending && "animate-spin")} />}
            loading={sync.isPending}
            onClick={() => sync.mutate()}
          >
            {t("syncNow")}
          </Button>
        }
      />

      <RefundQueue />

      {!data ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={ArrowDownLeft}
              tone="emerald"
              label={t("stats.inMonth")}
              value={fmt.vnd(data.stats.in_month)}
              sub={t("stats.inMonthSub")}
            />
            <Stat
              icon={CheckCircle2}
              tone="navy"
              label={t("stats.matched")}
              value={fmt.vnd(data.stats.matched_month)}
              sub={t("stats.matchedSub", { count: data.stats.matched })}
            />
            <Stat
              icon={AlertTriangle}
              tone={data.stats.unmatched > 0 ? "amber" : "slate"}
              label={t("stats.unmatched")}
              value={fmt.number(data.stats.unmatched)}
              sub={t("stats.unmatchedSub")}
            />
            <Stat
              icon={Landmark}
              tone="violet"
              label={t("stats.pending")}
              value={fmt.number(data.stats.pending_orders)}
              sub={fmt.vnd(data.stats.pending_amount)}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <section className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Landmark className="size-4 text-slate-500" aria-hidden />
                {t("account.title")}
              </h2>
              {data.config.payee ? (
                <div className="mt-4 grid gap-5 sm:grid-cols-[180px_1fr]">
                  <div className="flex flex-col items-center rounded-2xl bg-slate-50 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image */}
                    <img
                      src={accountQr(data.config.payee)}
                      alt={t("account.qrAlt")}
                      className="size-40 rounded-xl bg-white object-contain p-1.5"
                    />
                    <a
                      href={accountQr(data.config.payee)}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#123b70]"
                    >
                      <Download className="size-4" aria-hidden /> {t("account.download")}
                    </a>
                  </div>
                  <dl className="space-y-3 text-sm">
                    <Row
                      label={t("account.bank")}
                      value={`${bankName(data.config.payee.bank_bin)} (${data.config.payee.bank_code})`}
                    />
                    <Row
                      label={t("account.number")}
                      value={data.config.payee.account_number}
                      onCopy={() => copy(data.config.payee!.account_number)}
                      copyLabel={t("copy")}
                    />
                    <Row label={t("account.name")} value={data.config.payee.account_name} />
                    <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                      {t("account.envNote")}
                    </p>
                  </dl>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                  {t("account.missing")}
                </p>
              )}
            </section>

            <section className="rounded-2xl border bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Webhook className="size-4 text-slate-500" aria-hidden />
                {t("sepay.title")}
              </h2>
              <ul className="mt-4 divide-y rounded-xl border">
                <Check
                  ok={data.config.api_token_set}
                  label={t("sepay.apiToken")}
                  detail={
                    data.poll
                      ? data.poll.ok
                        ? t("sepay.pollOk", {
                            time: fmt.dateTime(data.poll.at),
                            count: data.poll.fetched,
                          })
                        : t("sepay.pollError", { error: data.poll.error ?? "" })
                      : t("sepay.pollNever")
                  }
                />
                <Check
                  ok={
                    data.config.auth_method === "hmac_sha256"
                      ? data.config.webhook_secret_set
                      : data.config.webhook_api_key_set
                  }
                  label={
                    data.config.auth_method === "hmac_sha256"
                      ? t("sepay.hmac")
                      : t("sepay.apiKey")
                  }
                  detail={
                    data.config.auth_method === "hmac_sha256"
                      ? t("sepay.hmacDetail")
                      : t("sepay.apiKeyDetail")
                  }
                />
                <Check
                  ok={data.webhook.count > 0}
                  warn={data.webhook.count === 0}
                  label={t("sepay.lastWebhook")}
                  detail={
                    data.webhook.last_at
                      ? t("sepay.lastWebhookAt", {
                          time: fmt.dateTime(data.webhook.last_at),
                          count: data.webhook.count,
                        })
                      : t("sepay.noWebhook")
                  }
                />
                {data.webhook.rejected_24h > 0 && (
                  <Check
                    ok={false}
                    label={t("sepay.rejected", { count: data.webhook.rejected_24h })}
                    detail={t("sepay.rejectedDetail")}
                  />
                )}
              </ul>
              <div className="mt-4 rounded-xl bg-[#123b70]/5 p-4">
                <p className="text-xs font-semibold text-slate-600">{t("sepay.urlLabel")}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-3 py-2 text-sm text-slate-900 ring-1 ring-slate-200">
                    {data.config.webhook_url}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Copy className="size-4" />}
                    onClick={() => copy(data.config.webhook_url)}
                  >
                    {t("copy")}
                  </Button>
                </div>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-5 text-slate-600">
                  <li>{t("sepay.step1")}</li>
                  <li>{t("sepay.step2")}</li>
                  <li>{t("sepay.step3")}</li>
                </ol>
              </div>
            </section>
          </div>
        </>
      )}

      <section className="rounded-2xl border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">{t("ledger.title")}</h2>
          <div className="flex gap-2" role="tablist">
            {TABS.map((key) => (
              <button
                key={key || "all"}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => {
                  setTab(key);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium",
                  tab === key
                    ? "bg-[#123b70] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                )}
              >
                {t(`ledger.tabs.${key || "ALL"}`)}
                {key === "UNMATCHED" && (data?.stats.unmatched ?? 0) > 0
                  ? ` · ${data?.stats.unmatched}`
                  : ""}
              </button>
            ))}
          </div>
        </div>
        {list.isLoading ? (
          <div className="h-40 animate-pulse bg-slate-50" />
        ) : rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">{t("ledger.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">{t("ledger.time")}</th>
                  <th className="px-3 py-3">{t("ledger.content")}</th>
                  <th className="px-3 py-3 text-right">{t("ledger.amount")}</th>
                  <th className="px-3 py-3">{t("ledger.status")}</th>
                  <th className="px-3 py-3">{t("ledger.order")}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <p className="font-medium text-slate-900">
                        {fmt.dateTime(row.transaction_date ?? row.created_at)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.gateway ?? ""} · {t(`ledger.source.${row.source ?? "POLL"}`)}
                      </p>
                    </td>
                    <td className="max-w-[320px] px-3 py-3">
                      <p className="line-clamp-2 text-slate-700">{row.content}</p>
                      {row.reference_code && (
                        <p className="text-xs text-slate-400">{row.reference_code}</p>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3 text-right font-semibold whitespace-nowrap",
                        row.transfer_type === "OUT" ? "text-rose-600" : "text-emerald-700",
                      )}
                    >
                      {row.transfer_type === "OUT" ? "−" : "+"}
                      {fmt.vnd(row.amount)}
                    </td>
                    <td className="px-3 py-3">
                      <Badge
                        variant={
                          row.processing_status === "MATCHED"
                            ? "success"
                            : row.match_reason === "DUPLICATE" ||
                                row.match_reason === "OUTGOING" ||
                                row.match_reason === "REFUND"
                              ? "default"
                              : "warning"
                        }
                      >
                        {row.processing_status === "MATCHED"
                          ? row.match_reason === "MANUAL"
                            ? t("ledger.matchedManual")
                            : t("ledger.matched")
                          : t(`ledger.reasons.${row.match_reason ?? "NO_CODE"}`)}
                      </Badge>
                      {row.refund_code && (
                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {row.refund_code}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {row.payment_code ? (
                        <>
                          <p className="font-medium text-slate-900">
                            {row.payment_code}
                            {row.receipt_number ? ` · ${row.receipt_number}` : ""}
                          </p>
                          <p className="text-xs text-slate-500">
                            {row.payer_name || row.payer_email} · {row.plan_code}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {row.processing_status !== "MATCHED" &&
                        row.transfer_type !== "OUT" &&
                        row.match_reason !== "DUPLICATE" &&
                        row.match_reason !== "REFUND" && (
                          <div className="flex flex-wrap justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              leftIcon={<Link2 className="size-4" />}
                              onClick={() => setMatching(row)}
                            >
                              {t("ledger.match")}
                            </Button>
                            {row.match_reason !== "WRONG_ACCOUNT" && (
                              <Button
                                size="sm"
                                variant="outline"
                                leftIcon={<Undo2 className="size-4" />}
                                onClick={() => setRefunding(row)}
                              >
                                {t("ledger.refund")}
                              </Button>
                            )}
                          </div>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t px-5 py-3 text-sm text-slate-600">
            <span>
              {t("ledger.pageInfo", { page, pages: Math.ceil(total / PAGE_SIZE), total })}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                {t("ledger.prev")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= Math.ceil(total / PAGE_SIZE)}
                onClick={() => setPage(page + 1)}
              >
                {t("ledger.next")}
              </Button>
            </div>
          </div>
        )}
      </section>

      {matching && <MatchDialog row={matching} onClose={() => setMatching(null)} />}
      {refunding && <RefundDialog row={refunding} onClose={() => setRefunding(null)} />}
    </div>
  );
}

function Stat({
  icon: Icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: LucideIcon;
  tone: "emerald" | "navy" | "amber" | "slate" | "violet";
  label: string;
  value: string;
  sub: string;
}) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-600",
    navy: "bg-[#123b70]/10 text-[#123b70]",
    amber: "bg-amber-50 text-amber-600",
    slate: "bg-slate-100 text-slate-500",
    violet: "bg-violet-50 text-violet-600",
  };
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className={cn("grid size-9 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <p className="mt-3 truncate text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 truncate text-xs text-slate-500">{sub}</p>
    </div>
  );
}

function Row({
  label,
  value,
  onCopy,
  copyLabel,
}: {
  label: string;
  value: string;
  onCopy?: () => void;
  copyLabel?: string;
}) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="flex items-center gap-2 font-semibold text-slate-900">
        {value}
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            aria-label={copyLabel}
            className="text-slate-400 hover:text-[#123b70]"
          >
            <Copy className="size-3.5" />
          </button>
        )}
      </dd>
    </div>
  );
}

function Check({
  ok,
  warn,
  label,
  detail,
}: {
  ok: boolean;
  warn?: boolean;
  label: string;
  detail: string;
}) {
  const Icon = ok ? ShieldCheck : warn ? AlertTriangle : XCircle;
  return (
    <li className="flex items-start gap-3 p-3">
      <Icon
        className={cn(
          "mt-0.5 size-5 shrink-0",
          ok ? "text-emerald-600" : warn ? "text-amber-500" : "text-rose-600",
        )}
        aria-hidden
      />
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="text-xs leading-5 text-slate-500">{detail}</p>
      </div>
    </li>
  );
}

function MatchDialog({ row, onClose }: { row: PlatformTransaction; onClose: () => void }) {
  const t = useTranslations("billing.platformFinance");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const match = useMutation({
    mutationFn: () => matchPlatformTransaction(row.id, code.trim().toUpperCase()),
    onSuccess: async () => {
      toast.success(t("ledger.matchDone"));
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/platform-finance"] });
      await queryClient.invalidateQueries({
        queryKey: ["/api/v1/platform-finance/transactions"],
      });
      onClose();
    },
    onError: (error) => toast.apiError(error, t("ledger.matchError")),
  });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("ledger.matchTitle")}</DialogTitle>
          <DialogDescription>
            {t("ledger.matchHint", { amount: fmt.vnd(row.amount) })}
          </DialogDescription>
        </DialogHeader>
        <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{row.content}</p>
        <Input
          label={t("ledger.matchCode")}
          placeholder="HRPXXXXXXXX"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            loading={match.isPending}
            disabled={!/^HRP[A-Z0-9]{8}$/.test(code.trim())}
            onClick={() => match.mutate()}
          >
            {t("ledger.match")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** A transfer that pays for nothing goes back: the code names the payer, otherwise the admin does. */
function RefundDialog({ row, onClose }: { row: PlatformTransaction; onClose: () => void }) {
  const t = useTranslations("billing.platformFinance");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const known = row.payer_email;
  const open = useMutation({
    mutationFn: () =>
      createRefund({
        transaction_id: row.id,
        ...(known ? {} : { payer_email: email.trim() }),
      }),
    onSuccess: async () => {
      toast.success(t("ledger.refundDone"));
      await queryClient.invalidateQueries({ queryKey: refundKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/platform-finance"] });
      await queryClient.invalidateQueries({
        queryKey: ["/api/v1/platform-finance/transactions"],
      });
      onClose();
    },
    onError: (error) => toast.apiError(error, t("ledger.refundError")),
  });
  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("ledger.refundTitle", { amount: fmt.vnd(row.amount) })}</DialogTitle>
          <DialogDescription>
            {known ? t("ledger.refundKnown", { email: known }) : t("ledger.refundHint")}
          </DialogDescription>
        </DialogHeader>
        <div className="my-4 space-y-4">
          <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{row.content}</p>
          {!known && (
            <Input
              type="email"
              label={t("ledger.refundEmail")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            loading={open.isPending}
            disabled={!known && !/^\S+@\S+\.\S+$/.test(email.trim())}
            onClick={() => open.mutate()}
          >
            {t("ledger.refund")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
