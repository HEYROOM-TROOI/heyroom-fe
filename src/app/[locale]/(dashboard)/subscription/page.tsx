"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, FileText, Gauge } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MyRefunds } from "@/components/payments/MyRefunds";
import { PlatformPayPanel } from "@/components/payments/PlatformPayPanel";
import { VoucherField, useVoucherPrice } from "@/components/payments/VoucherField";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  SUBSCRIPTION_QUERY_KEY,
  getMySubscription,
  renewSubscription,
  type PlatformPayment,
} from "@/lib/api/owner-applications";

/** Owner plan: room usage against the limit, renew/upgrade by VietQR to HeyRoom, receipts and periods. */
export default function SubscriptionPage() {
  const t = useTranslations("billing.subscription");
  const tv = useTranslations("promotions.field");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: SUBSCRIPTION_QUERY_KEY,
    queryFn: getMySubscription,
    refetchInterval: (q) => (q.state.data?.data?.pending ? 10_000 : false),
  });
  const data = query.data?.data;
  const [period, setPeriod] = useState(12);
  const [payment, setPayment] = useState<PlatformPayment | null>(null);
  const [voucherCode, setVoucherCode] = useState(
    useSearchParams().get("voucher")?.trim().toUpperCase() ?? "",
  );
  const [chosen, setChosen] = useState<string | null>(null);
  // Owners pick a plan first, then see its total (with any code) before opening the payment.
  const paidPlans = (data?.plans ?? []).filter((item) => item.monthly_price > 0);
  const selected =
    paidPlans.find((item) => item.code === (chosen ?? data?.current.plan_code)) ??
    paidPlans.find((item) => item.room_limit >= (data?.current.rooms_used ?? 0)) ??
    paidPlans[0];
  const voucher = useVoucherPrice({
    code: voucherCode,
    planCode: selected?.code ?? "",
    periodMonths: period,
    purpose: "RENEWAL",
    enabled: Boolean(selected),
  });
  const renew = useMutation({
    mutationFn: (planCode: string) =>
      renewSubscription({
        plan_code: planCode,
        period_months: period,
        voucher_code: voucher.price?.code ?? null,
      }),
    onSuccess: async (response) => {
      setPayment(response.data?.payment ?? null);
      await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
    },
    onError: (error) => toast.apiError(error, t("renewError")),
  });
  // The dialog follows the server: once the open order is paid it shows the receipt.
  const live = payment
    ? (data?.payments.find((item) => item.id === payment.id) ?? payment)
    : null;

  if (!data) return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;
  const { current } = data;
  const plan = data.plans.find((item) => item.code === current.plan_code);
  const usage = Math.min(
    100,
    Math.round((current.rooms_used / Math.max(1, current.room_limit)) * 100),
  );
  const daysLeft = current.ends_on
    ? Math.ceil(
        (Date.parse(`${current.ends_on}T23:59:59+07:00`) - query.dataUpdatedAt) / 86_400_000,
      )
    : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      {/* The order closing is when money may start being owed: load again. */}
      <MyRefunds key={data.pending?.id} />

      {data.pending && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-amber-950">
            {t("pendingBanner", {
              amount: fmt.vnd(data.pending.amount),
              plan:
                data.plans.find((item) => item.code === data.pending?.plan_code)?.name ??
                data.pending.plan_code,
              date: fmt.date(data.pending.expires_at),
            })}
          </p>
          <Button onClick={() => setPayment(data.pending)}>{t("payNow")}</Button>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {t("currentPlan")}
              </p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-semibold text-slate-900">
                <Crown className="size-5 text-[#b85e15]" aria-hidden />{" "}
                {plan?.name ?? current.plan_code}
              </p>
            </div>
            <Badge variant={current.status === "ACTIVE" ? "success" : "warning"}>
              {t(`status.${current.status}`)}
            </Badge>
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600">
                <Gauge className="size-4" aria-hidden />{" "}
                {t("roomsUsed", { used: current.rooms_used, limit: current.room_limit })}
              </span>
              <span className="font-semibold text-slate-800">{usage}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700",
                  usage >= 90 ? "bg-rose-500" : usage >= 70 ? "bg-amber-500" : "bg-[#123b70]",
                )}
                style={{ width: `${usage}%` }}
              />
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            {current.ends_on
              ? t("validUntil", {
                  date: fmt.date(current.ends_on),
                  days: Math.max(0, daysLeft ?? 0),
                })
              : current.status === "ACTIVE"
                ? t("noExpiry")
                : current.latest_end
                  ? t("expiredOn", { date: fmt.date(current.latest_end) })
                  : t("freeTier")}
          </p>
          {daysLeft !== null && daysLeft <= 7 && (
            <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              {t("expiringSoon")}
            </p>
          )}
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {t("agreement")}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("agreementBody")}</p>
          <Link
            href="/print/service-agreement"
            target="_blank"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#123b70] hover:underline"
          >
            <FileText className="size-4" aria-hidden /> {t("openAgreement")}
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{t("choose")}</h2>
            <p className="text-sm text-slate-600">{t("chooseHint")}</p>
          </div>
          <div className="flex gap-2 max-sm:flex-wrap" role="radiogroup">
            {[1, 6, 12].map((count) => (
              <button
                key={count}
                type="button"
                role="radio"
                aria-checked={period === count}
                onClick={() => setPeriod(count)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium max-sm:whitespace-nowrap",
                  period === count
                    ? "border-[#123b70] bg-[#123b70] text-white"
                    : "border-slate-200 text-slate-700 hover:border-[#123b70]/40",
                )}
              >
                {t("months", { count })}
                {count > 1 && (
                  <span
                    className={cn(
                      "ml-1.5 text-xs",
                      period === count ? "text-white/80" : "text-emerald-700",
                    )}
                  >
                    -{count === 6 ? 10 : 20}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.plans.map((item) => {
            const isCurrent = item.code === current.plan_code && current.status === "ACTIVE";
            const amount =
              item.prices?.find((price) => price.period_months === period)?.amount ?? 0;
            const fits = item.room_limit >= current.rooms_used;
            const isSelected = item.code === selected?.code;
            return (
              <article
                key={item.code}
                className={cn(
                  "flex flex-col rounded-2xl border p-5",
                  isSelected
                    ? "border-[#123b70] ring-2 ring-[#123b70]/10"
                    : "border-slate-200",
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  {isCurrent && <Badge variant="info">{t("current")}</Badge>}
                </div>
                <p className="mt-1 text-sm text-[#a44e13]">
                  {t("upTo", { count: item.room_limit })}
                </p>
                <p className="mt-3 text-2xl font-bold">
                  {item.monthly_price ? fmt.vnd(item.monthly_price) : t("free")}
                  {item.monthly_price > 0 && (
                    <span className="text-sm font-medium text-slate-500">{t("perMonth")}</span>
                  )}
                </p>
                {item.monthly_price > 0 && (
                  <p className="text-xs text-slate-500">
                    {t("total", { amount: fmt.vnd(amount), count: period })}
                  </p>
                )}
                <ul className="mt-3 flex-1 space-y-1 text-sm text-slate-600">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />{" "}
                      {feature}
                    </li>
                  ))}
                </ul>
                {item.monthly_price > 0 && (
                  <Button
                    className="mt-4 w-full rounded-full"
                    variant={isSelected ? "primary" : "outline"}
                    aria-pressed={isSelected}
                    disabled={!fits}
                    onClick={() => setChosen(item.code)}
                  >
                    {!fits ? t("tooSmall") : isSelected ? tv("selected") : tv("select")}
                  </Button>
                )}
              </article>
            );
          })}
        </div>
        {selected && (
          <div className="mt-5 grid items-center gap-4 border-t pt-5 lg:grid-cols-2">
            <VoucherField code={voucherCode} onCodeChange={setVoucherCode} {...voucher} />
            <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-3">
              <div className="text-right">
                <p className="text-sm text-slate-600">
                  {selected.name} · {t("months", { count: period })}
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {voucher.price && (
                    <span className="mr-2 text-base font-medium text-slate-500 line-through">
                      {fmt.vnd(voucher.price.list_amount)}
                    </span>
                  )}
                  {fmt.vnd(
                    voucher.price?.amount ??
                      selected.prices?.find((item) => item.period_months === period)?.amount ??
                      0,
                  )}
                </p>
              </div>
              <Button
                className="rounded-full"
                loading={renew.isPending}
                disabled={
                  voucher.loading ||
                  voucher.error !== null ||
                  selected.room_limit < current.rooms_used
                }
                onClick={() => renew.mutate(selected.code)}
              >
                {selected.code === current.plan_code
                  ? t("renew")
                  : selected.room_limit > current.room_limit
                    ? t("upgrade")
                    : t("switch")}
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-white">
        <h2 className="border-b px-5 py-4 text-lg font-semibold">{t("history")}</h2>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("colDate")}</TableHead>
                <TableHead>{t("colPlan")}</TableHead>
                <TableHead>{t("colAmount")}</TableHead>
                <TableHead>{t("colStatus")}</TableHead>
                <TableHead>{t("colReceipt")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.payments.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-slate-500">
                    {t("noPayments")}
                  </TableCell>
                </TableRow>
              )}
              {data.payments.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-sm">
                    {fmt.dateTime(item.paid_at ?? item.created_at)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {data.plans.find((p) => p.code === item.plan_code)?.name ?? item.plan_code}{" "}
                    · {t("months", { count: item.period_months })}
                  </TableCell>
                  <TableCell className="text-sm font-medium">{fmt.vnd(item.amount)}</TableCell>
                  <TableCell>
                    {item.status === "PENDING" ? (
                      <button
                        type="button"
                        className="text-sm font-semibold text-[#123b70] hover:underline"
                        onClick={() => setPayment(item)}
                      >
                        {t("payNow")}
                      </button>
                    ) : (
                      <Badge variant={item.status === "PAID" ? "success" : "warning"}>
                        {t(`paymentStatus.${item.status}`)}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {item.receipt_number ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <Dialog open={live !== null} onOpenChange={(open) => !open && setPayment(null)}>
        <DialogContent className="max-w-3xl sm:max-h-[94dvh] sm:overflow-y-auto">
          <DialogHeader className="mb-4">
            <DialogTitle>{t("payTitle")}</DialogTitle>
            <DialogDescription>{t("payBody")}</DialogDescription>
          </DialogHeader>
          {live && (
            <PlatformPayPanel
              payment={live}
              checking={query.isFetching}
              onCheck={() => void query.refetch()}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
