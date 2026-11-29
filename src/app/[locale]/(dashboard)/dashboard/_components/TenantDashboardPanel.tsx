"use client";

import { Link } from "@/i18n/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  FileText,
  LifeBuoy,
  ReceiptText,
  User,
  Wrench,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getTenantDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import {
  billPendingReportAmount,
  billingNumber,
  billingQueryKeys,
  getBillingBill,
  type BillingPayment,
} from "@/lib/api/billing";
import { useGetUnreadNotificationCount } from "@/api/endpoints/notifications";
import { useAuthStore } from "@/lib/stores";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";
import {
  PageHeading,
  Panel,
  StatusPill,
  displayNameOf,
  vnDateLine,
} from "@/components/dashboard/dashboard-kit";
import { DashboardError, DashboardLoading } from "./DashboardUi";

const BILL_STATUS_KEYS = ["ISSUED", "OVERDUE", "PAID"] as const;
const BILL_PILL_TONE = {
  ISSUED: "info",
  OVERDUE: "danger",
  PAID: "success",
} as const;

/** BillingProvider.getPayments orders payments by created_at DESC, so [0] is the latest. */
function latestPaymentOf(payments: BillingPayment[]): BillingPayment | null {
  return payments[0] ?? null;
}

export function TenantDashboardPanel() {
  const t = useTranslations("dashboard");
  const tUnavailable = useTranslations("navigation.unavailable");
  const fmt = useFormat();
  const locale = useLocale();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const query = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
  const nextBillId = query.data?.next_due_bill?.id ?? null;
  const billDetailQuery = useQuery({
    queryKey: billingQueryKeys.bill(nextBillId ?? "none"),
    queryFn: ({ signal }) => getBillingBill(nextBillId!, signal),
    enabled: Boolean(nextBillId),
    staleTime: 30_000,
  });
  // Same hook/key the notification bell uses — badge count is cache-shared.
  const { data: unreadData } = useGetUnreadNotificationCount({
    query: { enabled: isAuthenticated, refetchInterval: 60_000 },
  });
  const unreadCount = unreadData?.data?.count ?? 0;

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

  const firstContract = data.contracts[0];

  const tiles = (
    <div className="grid grid-cols-2 gap-3">
      <Link
        href={workspaceHref("tenant", "/bills")}
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-600"
        >
          <ReceiptText className="size-4" />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-900">
          {t("overview.tenantPanel.tiles.bills")}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {unpaidBills.length > 0
            ? t("overview.tenantPanel.tiles.billsUnpaid", {
                count: unpaidBills.length,
              })
            : t("overview.tenantPanel.noDueTitle")}
        </p>
      </Link>
      <Link
        href={workspaceHref("tenant", "/account/contracts")}
        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
        >
          <FileText className="size-4" />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-900">
          {t("overview.tenantPanel.tiles.contracts")}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {firstContract
            ? firstContract.status === "ENDING_SOON"
              ? t("overview.tenantPanel.statusEndingSoon")
              : t("overview.tenantPanel.statusActive")
            : t("overview.tenantPanel.tiles.contractsEmpty")}
        </p>
      </Link>
      <Link
        href={workspaceHref("tenant", "/notifications")}
        className="relative rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
      >
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-amber-950"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-violet-50 text-violet-600"
        >
          <Bell className="size-4" />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-900">
          {t("overview.tenantPanel.tiles.notifications")}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {unreadCount > 0
            ? t("overview.tenantPanel.tiles.unread", { count: unreadCount })
            : t("overview.tenantPanel.tiles.notificationsEmpty")}
        </p>
      </Link>
      <div
        aria-disabled="true"
        className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4"
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-400"
        >
          <Wrench className="size-4" />
        </span>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-500">
            {t("overview.tenantPanel.tiles.repair")}
          </p>
          <UnavailableBadge />
        </div>
        <span className="sr-only">{tUnavailable("reasons.incidents")}</span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4 md:space-y-6">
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
      />

      <p className="text-xs text-slate-500">
        {t("overview.freshness", { time: fmt.dateTime(data.generated_at) })}
      </p>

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
          {tiles}
        </>
      ) : (
        <>
          <div className="grid items-start gap-4 xl:grid-cols-5">
            {/* Hero: amount due */}
            <section
              aria-label={t("overview.tenantPanel.dueTitle")}
              className="rounded-2xl p-5 text-white shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6 xl:col-span-3"
              style={{
                background: "linear-gradient(135deg, #0f1b2e 0%, #13284a 100%)",
              }}
            >
              {nextBill ? (
                <>
                  <p className="text-xs font-medium tracking-wider text-slate-300 uppercase">
                    {t("overview.tenantPanel.heroDueLabel")}
                  </p>
                  <p className="mt-2 text-4xl font-bold tracking-tight break-words">
                    {fmt.vnd(nextBill.remaining_amount)}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {t("overview.tenantPanel.heroBillLine", {
                      code: nextBill.bill_code,
                      due: fmt.date(nextBill.due_date),
                    })}
                  </p>
                  {heroPill ? <div className="mt-3">{heroPill}</div> : null}
                  {billingNumber(nextBill.electricity_amount) > 0 ||
                  billingNumber(nextBill.water_amount) > 0 ? (
                    <p className="mt-3 text-xs leading-5 text-slate-400">
                      {t("overview.tenantPanel.dueUtilities", {
                        elecAmount: fmt.vnd(nextBill.electricity_amount),
                        elecUsage: nextBill.electricity_usage,
                        waterAmount: fmt.vnd(nextBill.water_amount),
                        waterUsage: nextBill.water_usage,
                      })}
                    </p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={workspaceHref("tenant", `/bills/${nextBill.id}`)}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-white/50"
                    >
                      {paymentState?.kind === "rejected"
                        ? t("overview.tenantPanel.viewBillRejected")
                        : t("overview.tenantPanel.viewBill")}
                    </Link>
                    <span className="inline-flex min-h-11 items-center rounded-lg bg-white/10 px-3 text-xs font-medium text-slate-200">
                      {nextBill.property_name} · {nextBill.room_name}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-start gap-3 py-2">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"
                  >
                    <CheckCircle2 className="size-5" />
                  </span>
                  <p className="text-xl font-bold tracking-tight">
                    {t("overview.tenantPanel.noDueTitle")}
                  </p>
                  <Link
                    href={workspaceHref("tenant", "/bills")}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white transition-colors outline-none hover:bg-[#1d4ed8] focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    {t("overview.tenantPanel.billsHistoryLink")}
                  </Link>
                </div>
              )}
            </section>
            <div className="xl:col-span-2">{tiles}</div>
          </div>

          <Panel
            title={t("overview.tenantPanel.unpaidTitle")}
            icon={ReceiptText}
            bodyClassName="py-1"
          >
            {unpaidBills.length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-slate-500">
                {t("overview.tenantPanel.unpaidEmpty")}
              </p>
            ) : (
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
            )}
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

          <Panel title={t("overview.tenantPanel.homeTitle")} icon={User} bodyClassName="py-2">
            <ul className="space-y-2 px-5">
              {data.contracts.map((contract) => (
                <li key={contract.id} className="rounded-xl border border-slate-200/80 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {contract.property_name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {contract.room_name.trim().startsWith("Phòng")
                          ? contract.room_name.trim()
                          : t("overview.tenantPanel.roomPrefix", {
                              room: contract.room_name.trim(),
                            })}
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
        </>
      )}
    </div>
  );
}
