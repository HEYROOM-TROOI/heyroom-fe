"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { QrFrame } from "@/components/payments/QrFrame";
import { TenantWelcomeCard } from "@/components/messaging/TenantWelcomeCard";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Camera,
  CheckCircle2,
  Copy,
  HandCoins,
  Home,
  LifeBuoy,
  ReceiptText,
  User,
  DoorOpen,
  Wrench,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getTenantDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { addDaysToDateOnly, vietnamDateString } from "@/lib/i18n/format";
import {
  billPendingReportAmount,
  billReportableAmount,
  billingNumber,
  billingQueryKeys,
  getBillingBill,
  getBillingPayments,
  qrImageUrl,
  type BillingPayment,
} from "@/lib/api/billing";
import { useGetNotifications } from "@/api/endpoints/notifications";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  CONTRACT_EXPIRY_WINDOW_DAYS,
  PageHeading,
  Panel,
  StatusPill,
  displayNameOf,
  vnDateLine,
} from "@/components/dashboard/dashboard-kit";
import {
  UtilityMeters,
  costSoFar,
  useTenantUsage,
} from "@/components/dashboard/UtilityMeters";
import { DashboardError, DashboardLoading } from "./DashboardUi";

const BILL_STATUS_KEYS = ["ISSUED", "OVERDUE", "PAID"] as const;
const BILL_PILL_TONE = {
  ISSUED: "info",
  OVERDUE: "danger",
  PAID: "success",
} as const;
const PAYMENT_PILL_TONE = {
  PENDING: "warning",
  PARTIAL: "info",
  CONFIRMED: "success",
  FAILED: "danger",
  REFUNDED: "muted",
} as const;

/** What a tenant does from here and cannot reach from the phone's bottom bar. */
const QUICK_ACTIONS = [
  { key: "meters", href: "/meter-readings", icon: Camera, tone: "bg-sky-50 text-sky-600" },
  { key: "repair", href: "/incidents", icon: Wrench, tone: "bg-rose-50 text-rose-600" },
  {
    key: "payments",
    href: "/payments",
    icon: HandCoins,
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "moveOut",
    href: "/room-checkout-requests",
    icon: DoorOpen,
    tone: "bg-amber-50 text-amber-600",
  },
] as const;

/** Bell-style deep link guard: internal absolute paths only. */
function notificationTarget(deepLink: string | null): string | null {
  return deepLink && deepLink.startsWith("/") && !deepLink.startsWith("//") ? deepLink : null;
}

/** BillingProvider.getPayments orders payments by created_at DESC, so [0] is the latest. */
function latestPaymentOf(payments: BillingPayment[]): BillingPayment | null {
  return payments[0] ?? null;
}

export function TenantDashboardPanel() {
  const t = useTranslations("dashboard");
  const tBilling = useTranslations("billing");
  const tCommon = useTranslations("common");
  const fmt = useFormat();
  const locale = useLocale();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [transferOpen, setTransferOpen] = useState(false);
  const [roomId, setRoomId] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
  const usageQuery = useTenantUsage();
  const nextBillId = query.data?.next_due_bill?.id ?? null;
  const billDetailQuery = useQuery({
    queryKey: billingQueryKeys.bill(nextBillId ?? "none"),
    queryFn: ({ signal }) => getBillingBill(nextBillId!, signal),
    enabled: Boolean(nextBillId),
    staleTime: 30_000,
  });
  // Same params as the bell's inbox call — one cache entry, no second request.
  const { data: inboxData } = useGetNotifications(
    { page: 1, pageSize: 6 },
    { query: { enabled: isAuthenticated } },
  );
  const paymentsQuery = useQuery({
    queryKey: [...billingQueryKeys.payments, { dashboard: "tenant" }],
    queryFn: ({ signal }) => getBillingPayments({ page: 1, pageSize: 3 }, signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  if (query.isLoading)
    return <DashboardLoading label={t("overview.tenantPanel.loadingLabel")} />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  const nextBill = data.next_due_bill;
  const billDetail = billDetailQuery.data?.data ?? null;
  const unpaidBills = data.bills.filter(
    (bill) => bill.status === "ISSUED" || bill.status === "OVERDUE",
  );
  const transfer = billDetail?.bank_transfer ?? null;
  const qr = billDetail ? qrImageUrl(billDetail) : null;
  const pendingAmount = billDetail ? billPendingReportAmount(billDetail) : 0;
  const reportable = billDetail
    ? billReportableAmount(billDetail, { reservePending: true })
    : 0;
  const canTransfer = Boolean(
    nextBill &&
    reportable > 0 &&
    (nextBill.status === "ISSUED" || nextBill.status === "OVERDUE"),
  );
  const latestPayment = billDetail ? latestPaymentOf(billDetail.payments) : null;
  const showReportAction = Boolean(nextBill) && latestPayment?.status !== "PENDING";
  const vnToday = vietnamDateString();
  const vnWindowEnd = addDaysToDateOnly(vnToday, CONTRACT_EXPIRY_WINDOW_DAYS);
  const expiringContracts = data.contracts.filter(
    (contract) =>
      contract.end_date && contract.end_date >= vnToday && contract.end_date <= vnWindowEnd,
  );
  const recentPayments = paymentsQuery.data?.data?.rows ?? [];
  const inboxRows = (inboxData?.data?.rows ?? []).slice(0, 3);
  const multiRoom = data.contracts.length > 1;
  // Integer VND arithmetic — no float drift.
  const otherAmount = nextBill
    ? billingNumber(nextBill.total_amount) -
      billingNumber(nextBill.rent_amount) -
      billingNumber(nextBill.electricity_amount) -
      billingNumber(nextBill.water_amount)
    : 0;

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(tCommon("actions.copied"));
    } catch {
      toast.error(tCommon("actions.copyFailed"));
    }
  };

  const paymentState:
    | { kind: "pending"; amount: number }
    | { kind: "rejected"; reason: string | null }
    | { kind: "partial"; paid: string }
    | null = (() => {
    if (!billDetail) return null;
    const pending = billPendingReportAmount(billDetail);
    if (pending > 0) return { kind: "pending", amount: pending };
    const latest = latestPaymentOf(billDetail.payments);
    if (latest?.status === "FAILED")
      return { kind: "rejected", reason: latest.rejection_reason };
    if (
      billingNumber(billDetail.paid_amount) > 0 &&
      billingNumber(billDetail.remaining_amount) > 0
    )
      return { kind: "partial", paid: fmt.vnd(billDetail.paid_amount) };
    return null;
  })();

  // B-07: explain the exact onboarding state instead of a generic empty box.
  const onboardingSteps: Array<{ label: string; hint?: string; cta?: string }> = [];
  if (data.onboarding.pending_signature > 0) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSteps.pendingSignature", {
        count: data.onboarding.pending_signature,
      }),
      cta: t("overview.tenantPanel.onboardingSteps.pendingSignatureCta"),
    });
  }
  if (data.onboarding.signed_pending_activation > 0) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSteps.signedPendingActivation", {
        count: data.onboarding.signed_pending_activation,
      }),
      cta: t("overview.tenantPanel.onboardingSteps.signedPendingActivationCta"),
    });
  }
  if (data.onboarding.pending_invite) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSteps.pendingInvite"),
    });
  }
  if (data.onboarding.pending_relationship_review) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSteps.pendingReview"),
    });
  }
  if (
    !data.onboarding.linked_resident &&
    !data.onboarding.pending_invite &&
    !data.onboarding.pending_relationship_review
  ) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSteps.unlinked"),
      hint: t("overview.tenantPanel.onboardingSteps.unlinkedHint"),
    });
  }

  const heroPill = (() => {
    if (!paymentState) return null;
    if (paymentState.kind === "pending") {
      return (
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-medium text-amber-300">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-400" />
            {t("overview.tenantPanel.paymentPending", {
              amount: fmt.vnd(paymentState.amount),
            })}
          </span>
          <p className="mt-1.5 text-xs text-slate-400">
            {t("overview.tenantPanel.paymentPendingHint")}
          </p>
        </div>
      );
    }
    if (paymentState.kind === "rejected") {
      return (
        <div role="alert">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-400/15 px-3 py-1 text-xs font-medium text-red-300">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-red-400" />
            {t("overview.tenantPanel.paymentRejected")}
          </span>
          {paymentState.reason ? (
            <p className="mt-1.5 text-xs text-slate-300">
              {t("overview.tenantPanel.paymentRejectedReason", {
                reason: paymentState.reason,
              })}
            </p>
          ) : null}
        </div>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-300">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
        {t("overview.tenantPanel.paymentPartial", { amount: paymentState.paid })}
      </span>
    );
  })();

  const room =
    data.contracts.find((contract) => contract.room_id === roomId) ?? data.contracts[0];
  const roomLabel = (name: string) =>
    name.trim().startsWith("Phòng")
      ? name.trim()
      : t("overview.tenantPanel.roomPrefix", { room: name.trim() });
  const usageRoom = usageQuery.data?.rooms.find((item) => item.room_id === room?.room_id);
  const utilitiesSoFar = costSoFar(usageRoom);
  const lastPayment = recentPayments.find((payment) => payment.status === "CONFIRMED");

  const quickActions = (
    <nav aria-label={t("overview.tenantPanel.actions.aria")}>
      <ul className="grid grid-cols-4 gap-2 md:gap-4">
        {QUICK_ACTIONS.map(({ key, href, icon: Icon, tone }) => (
          <li key={key}>
            <Link
              href={workspaceHref("tenant", href)}
              className="flex h-full flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-1.5 py-3 text-center shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#2563eb]/40 md:flex-row md:gap-3 md:p-4 md:text-left"
            >
              <span
                aria-hidden="true"
                className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone}`}
              >
                <Icon className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs leading-4 font-semibold text-slate-900 md:text-sm">
                  {t(`overview.tenantPanel.actions.${key}`)}
                </span>
                <span className="mt-0.5 hidden text-xs text-slate-500 lg:block">
                  {t(`overview.tenantPanel.actions.${key}Hint`)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 md:space-y-6">
      <PageHeading
        eyebrowDate={vnDateLine(locale)}
        title={
          <span id="workspace-title">
            {t("overview.tenantPanel.headingGreeting", {
              name: displayNameOf(user?.fullName, user?.email),
            })}
          </span>
        }
        subtitle={t("overview.tenantPanel.headingSubtitle")}
        actions={
          multiRoom ? (
            <div
              role="group"
              aria-label={t("overview.tenantPanel.roomPicker")}
              className="flex flex-wrap gap-2"
            >
              {data.contracts.map((contract) => (
                <button
                  key={contract.id}
                  type="button"
                  aria-pressed={contract.room_id === room?.room_id}
                  onClick={() => setRoomId(contract.room_id)}
                  className="min-h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40 aria-pressed:border-[#0f1b2e] aria-pressed:bg-[#0f1b2e] aria-pressed:text-white"
                >
                  {roomLabel(contract.room_name)}
                </button>
              ))}
            </div>
          ) : room ? (
            <p className="hidden min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 lg:inline-flex">
              <Home aria-hidden="true" className="size-4 text-slate-400" />
              {roomLabel(room.room_name)} · {room.property_name}
            </p>
          ) : null
        }
      />
      <TenantWelcomeCard />

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {t("overview.tenantPanel.refreshError")}
        </p>
      ) : null}

      {data.contracts.length === 0 ? (
        <>
          {onboardingSteps.length > 0 ? (
            <ol className="space-y-2" aria-label={t("overview.tenantPanel.onboardingAria")}>
              {onboardingSteps.map((step, index) => (
                <li
                  key={step.label}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.04)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-[#2563eb]"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-800">{step.label}</p>
                    {step.hint ? (
                      <p className="mt-1 text-xs leading-5 text-slate-500">{step.hint}</p>
                    ) : null}
                    {step.cta ? (
                      <Link
                        href={workspaceHref("tenant", "/account/contracts")}
                        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white transition-colors outline-none hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                      >
                        {step.cta}
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <Panel title={t("overview.tenantPanel.emptyTitle")}>
              <p className="px-5 py-4 text-sm text-slate-500">
                {t("overview.tenantPanel.emptyDetail")}
              </p>
            </Panel>
          )}
          {quickActions}
        </>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* Hero: amount due */}
            <section
              aria-label={t("overview.tenantPanel.dueTitle")}
              className="flex flex-col rounded-2xl p-5 text-white shadow-[0_1px_2px_rgba(16,24,40,.04)] md:col-span-2 xl:col-span-1"
              style={{
                background: "linear-gradient(135deg, #0f1b2e 0%, #13284a 100%)",
              }}
            >
              {nextBill ? (
                <>
                  <p className="text-xs font-medium tracking-wider text-slate-300 uppercase">
                    {t("overview.tenantPanel.heroDueLabel")}
                    {multiRoom ? ` · ${roomLabel(nextBill.room_name)}` : ""}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight break-words 2xl:text-4xl">
                    {fmt.vnd(nextBill.remaining_amount)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {t("overview.tenantPanel.heroBillLine", {
                      code: nextBill.bill_code,
                      due: fmt.date(nextBill.due_date),
                    })}
                  </p>
                  {heroPill ? <div className="mt-3">{heroPill}</div> : null}
                  <ul className="mt-3 space-y-0.5 text-xs leading-5 text-slate-400">
                    <li>
                      {t("overview.tenantPanel.utilRent", {
                        amount: fmt.vnd(nextBill.rent_amount),
                      })}
                    </li>
                    <li>
                      {billingNumber(nextBill.electricity_amount) > 0 ||
                      billingNumber(nextBill.electricity_usage) > 0
                        ? t("overview.tenantPanel.utilElectric", {
                            usage: nextBill.electricity_usage,
                            amount: fmt.vnd(nextBill.electricity_amount),
                          })
                        : t("overview.tenantPanel.utilElectricNone")}
                    </li>
                    <li>
                      {billingNumber(nextBill.water_amount) > 0 ||
                      billingNumber(nextBill.water_usage) > 0
                        ? t("overview.tenantPanel.utilWater", {
                            usage: nextBill.water_usage,
                            amount: fmt.vnd(nextBill.water_amount),
                          })
                        : t("overview.tenantPanel.utilWaterNone")}
                    </li>
                    {otherAmount !== 0 ? (
                      <li>
                        {t("overview.tenantPanel.utilOther", {
                          amount: fmt.vnd(otherAmount),
                        })}
                      </li>
                    ) : null}
                  </ul>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {t("overview.tenantPanel.utilNote")}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <Link
                      href={workspaceHref("tenant", `/bills/${nextBill.id}`)}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      {paymentState?.kind === "rejected"
                        ? t("overview.tenantPanel.viewBillRejected")
                        : t("overview.tenantPanel.viewBill")}
                    </Link>
                    {canTransfer ? (
                      <button
                        type="button"
                        onClick={() => setTransferOpen(true)}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/30 bg-white/10 px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/50"
                      >
                        {t("overview.tenantPanel.transferAction")}
                      </button>
                    ) : null}
                    {showReportAction ? (
                      <Link
                        href={workspaceHref("tenant", `/bills/${nextBill.id}#report`)}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/30 bg-white/10 px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/50"
                      >
                        {t("overview.tenantPanel.reportAction")}
                      </Link>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"
                  >
                    <CheckCircle2 className="size-5" />
                  </span>
                  <p className="text-xl font-bold tracking-tight">
                    {t("overview.tenantPanel.noDueTitle")}
                  </p>
                  {lastPayment ? (
                    <p className="text-sm leading-6 text-slate-300">
                      {t("overview.tenantPanel.lastPaid", {
                        amount: fmt.vnd(lastPayment.amount),
                        date: fmt.date(lastPayment.paid_at ?? lastPayment.created_at),
                      })}
                    </p>
                  ) : null}
                  {utilitiesSoFar !== null ? (
                    <div className="mt-1 w-full border-t border-white/15 pt-4">
                      <p className="text-xs text-slate-300">
                        {t("overview.tenantPanel.utilitiesSoFar")}
                      </p>
                      <p className="mt-1 text-2xl font-bold tracking-tight">
                        {fmt.vnd(utilitiesSoFar)}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {t("overview.tenantPanel.utilitiesSoFarHint")}
                      </p>
                    </div>
                  ) : null}
                  <Link
                    href={workspaceHref("tenant", "/bills")}
                    className="mt-auto inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    {t("overview.tenantPanel.billsHistoryLink")}
                  </Link>
                </div>
              )}
            </section>
            {room ? <UtilityMeters roomId={room.room_id} /> : null}
          </div>

          {quickActions}

          {expiringContracts.map((contract) => (
            <Link
              key={contract.id}
              href={workspaceHref("tenant", `/account/contracts#contract-${contract.id}`)}
              className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 transition-colors outline-none hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {t("overview.tenantPanel.expiryBanner", {
                room: contract.room_name.trim().replace(/^Phòng\s+/, ""),
                date: fmt.date(contract.end_date!),
              })}
            </Link>
          ))}

          <div className="grid items-start gap-4 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-3">
              {unpaidBills.length > 1 ? (
                <Panel
                  title={t("overview.tenantPanel.unpaidTitle")}
                  icon={ReceiptText}
                  bodyClassName="py-1"
                >
                  <ul className="divide-y divide-slate-100 px-5">
                    {unpaidBills.map((bill) => (
                      <li key={bill.id}>
                        <Link
                          href={workspaceHref("tenant", `/bills/${bill.id}`)}
                          className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {bill.bill_code}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {t("overview.tenantPanel.dueLabel", {
                                due: fmt.date(bill.due_date),
                              })}
                              {multiRoom && bill.room_name ? ` · ${bill.room_name}` : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <StatusPill
                              tone={
                                (BILL_STATUS_KEYS as readonly string[]).includes(bill.status)
                                  ? BILL_PILL_TONE[bill.status as keyof typeof BILL_PILL_TONE]
                                  : "muted"
                              }
                            >
                              {(BILL_STATUS_KEYS as readonly string[]).includes(bill.status)
                                ? t(`overview.tenantPanel.billStatuses.${bill.status}`)
                                : bill.status}
                            </StatusPill>
                            <p className="text-sm font-semibold text-slate-900">
                              {fmt.vnd(bill.remaining_amount)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-slate-100 px-5 py-3">
                    <Link
                      href={workspaceHref("tenant", "/bills")}
                      className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#2563eb] hover:underline"
                    >
                      {t("overview.tenantPanel.allBills")}{" "}
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </Panel>
              ) : null}

              {recentPayments.length > 0 ? (
                <Panel
                  title={t("overview.tenantPanel.paymentsTitle")}
                  icon={ReceiptText}
                  bodyClassName="py-1"
                >
                  <ul className="divide-y divide-slate-100 px-5">
                    {recentPayments.map((payment) => (
                      <li key={payment.id}>
                        <Link
                          href={workspaceHref("tenant", `/bills/${payment.bill_id}`)}
                          className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {fmt.vnd(payment.amount)}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {fmt.date(payment.paid_at ?? payment.created_at)}
                            </p>
                          </div>
                          <StatusPill
                            tone={
                              (Object.keys(PAYMENT_PILL_TONE) as readonly string[]).includes(
                                payment.status,
                              )
                                ? PAYMENT_PILL_TONE[
                                    payment.status as keyof typeof PAYMENT_PILL_TONE
                                  ]
                                : "muted"
                            }
                          >
                            {(Object.keys(PAYMENT_PILL_TONE) as readonly string[]).includes(
                              payment.status,
                            )
                              ? tBilling(`paymentStatus.${payment.status}`)
                              : payment.status}
                          </StatusPill>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Panel>
              ) : null}

              <Panel
                title={t("overview.tenantPanel.notificationsTitle")}
                icon={Bell}
                bodyClassName="py-1"
              >
                {inboxRows.length === 0 ? (
                  <p className="px-5 py-6 text-center text-sm text-slate-500">
                    {t("overview.tenantPanel.notificationsEmpty")}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 px-5">
                    {inboxRows.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={
                            notificationTarget(item.deep_link) ??
                            workspaceHref("tenant", "/notifications")
                          }
                          className="-mx-2 flex min-h-11 items-start gap-2.5 rounded-lg px-2 py-2.5 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                        >
                          {!item.read_at ? (
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500"
                            />
                          ) : (
                            <span aria-hidden="true" className="mt-1.5 size-2 shrink-0" />
                          )}
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-slate-900">
                              {item.title}
                            </span>
                            {item.body ? (
                              <span className="mt-0.5 block truncate text-xs text-slate-500">
                                {item.body}
                              </span>
                            ) : null}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-slate-100 px-5 py-3">
                  <Link
                    href={workspaceHref("tenant", "/notifications")}
                    className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#2563eb] hover:underline"
                  >
                    {t("overview.tenantPanel.allNotifications")}{" "}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </Panel>
            </div>
            <div className="lg:col-span-2">
              <Panel
                title={t("overview.tenantPanel.homeTitle")}
                icon={Home}
                bodyClassName="py-2"
              >
                <ul className="space-y-2 px-5">
                  {data.contracts.map((contract) => (
                    <li
                      key={contract.id}
                      className="rounded-xl border border-slate-200/80 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {contract.property_name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {roomLabel(contract.room_name)}
                            {contract.building_name ? ` · ${contract.building_name}` : ""}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-500">
                            {fmt.date(contract.start_date)}
                            {contract.end_date
                              ? ` – ${fmt.date(contract.end_date)}`
                              : ` – ${t("overview.tenantPanel.noEndDate")}`}
                          </p>
                        </div>
                        <StatusPill
                          tone={contract.status === "ENDING_SOON" ? "warning" : "success"}
                        >
                          {contract.status === "ENDING_SOON"
                            ? t("overview.tenantPanel.statusEndingSoon")
                            : t("overview.tenantPanel.statusActive")}
                        </StatusPill>
                      </div>
                      <Link
                        href={workspaceHref(
                          "tenant",
                          `/account/contracts#contract-${contract.id}`,
                        )}
                        className="mt-2.5 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#2563eb] hover:underline"
                      >
                        {t("overview.tenantPanel.viewContract")}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-1 divide-y divide-slate-100 border-t border-slate-100 px-5">
                  <li>
                    <Link
                      href={workspaceHref("tenant", "/account")}
                      className="-mx-2 flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-slate-700 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                    >
                      <User aria-hidden="true" className="size-4 text-slate-400" />
                      {t("overview.tenantPanel.shortcuts.profile")}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="-mx-2 flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-slate-700 transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                    >
                      <LifeBuoy aria-hidden="true" className="size-4 text-slate-400" />
                      {t("overview.tenantPanel.shortcuts.help")}
                    </Link>
                  </li>
                </ul>
              </Panel>
            </div>
          </div>
        </>
      )}

      <p className="text-xs text-slate-500">
        {t("overview.freshness", { time: fmt.dateTime(data.generated_at) })}
      </p>

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent
          title={t("overview.tenantPanel.transferTitle")}
          description={t("overview.tenantPanel.transferDescription")}
          className="max-w-3xl sm:max-h-[94dvh] sm:overflow-y-auto"
        >
          {transfer && qr ? (
            <div className="flex flex-col gap-4">
              {pendingAmount > 0 ? (
                <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  {t("overview.tenantPanel.transferPendingNote", {
                    pending: fmt.vnd(pendingAmount),
                    reportable: fmt.vnd(reportable),
                  })}
                </p>
              ) : null}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(300px,352px)_1fr]">
                <QrFrame
                  src={qr}
                  alt={tBilling("billDetail.qrAlt")}
                  fileName={`VietQR-${transfer.reference}`}
                  headline={fmt.vnd(reportable)}
                  lines={[transfer.bank_account_name, transfer.bank_account_number]}
                  className="self-start"
                />
                <ul className="flex flex-col gap-2">
                  {[
                    {
                      key: "accountNumber",
                      label: t("overview.tenantPanel.transferAccountNumber"),
                      display: transfer.bank_account_number,
                      copy: transfer.bank_account_number,
                    },
                    {
                      key: "accountName",
                      label: t("overview.tenantPanel.transferAccountName"),
                      display: transfer.bank_account_name,
                      copy: transfer.bank_account_name,
                    },
                    {
                      key: "amount",
                      label: t("overview.tenantPanel.transferAmount"),
                      display: fmt.vnd(reportable),
                      copy: String(reportable),
                    },
                    {
                      key: "content",
                      label: t("overview.tenantPanel.transferContent"),
                      display: transfer.reference,
                      copy: transfer.reference,
                    },
                  ].map((row) => (
                    <li
                      key={row.key}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{row.label}</p>
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {row.display}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyText(row.copy)}
                        aria-label={tCommon("actions.copyItem", { label: row.label })}
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors outline-none hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                      >
                        <Copy aria-hidden="true" className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs leading-5 text-slate-500">
                {tBilling("billDetail.qrNote")}
              </p>
            </div>
          ) : (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {tBilling("billDetail.noBankInfo")}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
