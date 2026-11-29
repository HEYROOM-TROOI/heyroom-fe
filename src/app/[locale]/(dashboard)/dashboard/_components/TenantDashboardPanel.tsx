"use client";

import { Link } from "@/i18n/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Bell, LifeBuoy, User, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";
import {
  DashboardEmpty,
  DashboardError,
  DashboardLoading,
  DashboardSectionTitle,
} from "./DashboardUi";

const BILL_STATUS_KEYS = ["ISSUED", "OVERDUE", "PAID"] as const;

/** BillingProvider.getPayments orders payments by created_at DESC, so [0] is the latest. */
function latestPaymentOf(payments: BillingPayment[]): BillingPayment | null {
  return payments[0] ?? null;
}

export function TenantDashboardPanel() {
  const t = useTranslations("dashboard");
  const tUnavailable = useTranslations("navigation.unavailable");
  const fmt = useFormat();
  const query = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
  });
  const nextBillId = query.data?.next_due_bill?.id ?? null;
  const billDetailQuery = useQuery({
    queryKey: billingQueryKeys.bill(nextBillId ?? "none"),
    queryFn: ({ signal }) => getBillingBill(nextBillId!, signal),
    enabled: Boolean(nextBillId),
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

  const helpCard = (
    <aside className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">{t("overview.tenantPanel.helpTitle")}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        {t("overview.tenantPanel.helpDetail")}
      </p>
      <Link
        href="/contact"
        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-[#123b70] transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        {t("overview.tenantPanel.helpCta")}
      </Link>
    </aside>
  );

  const shortcuts = (
    <section aria-labelledby="tenant-shortcuts-title">
      <DashboardSectionTitle
        id="tenant-shortcuts-title"
        title={t("overview.tenantPanel.shortcutsTitle")}
      />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Link
          href={workspaceHref("tenant", "/account")}
          className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <User aria-hidden="true" className="size-4 shrink-0 text-[#123b70]" />
          {t("overview.tenantPanel.shortcuts.profile")}
        </Link>
        <Link
          href={workspaceHref("tenant", "/notifications")}
          className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <Bell aria-hidden="true" className="size-4 shrink-0 text-[#123b70]" />
          {t("overview.tenantPanel.shortcuts.notifications")}
        </Link>
        <Link
          href="/contact"
          className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        >
          <LifeBuoy aria-hidden="true" className="size-4 shrink-0 text-[#123b70]" />
          {t("overview.tenantPanel.shortcuts.help")}
        </Link>
        <div
          aria-disabled="true"
          className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-400"
        >
          <Wrench aria-hidden="true" className="size-4 shrink-0" />
          <span className="flex-1">{t("overview.tenantPanel.shortcuts.repair")}</span>
          <UnavailableBadge />
          <span className="sr-only">{tUnavailable("reasons.incidents")}</span>
        </div>
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            {t("overview.tenantPanel.scopeEyebrow")}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t("overview.tenantPanel.updatedAt", {
              time: fmt.dateTime(data.generated_at),
              asOf: data.as_of,
              timezone: data.timezone,
            })}
          </p>
        </div>
        <Link
          href={workspaceHref("tenant", "/account")}
          className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:self-auto"
        >
          {t("overview.tenantPanel.myProfile")}{" "}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </section>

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
          <DashboardEmpty
            title={t("overview.tenantPanel.emptyTitle")}
            detail={t("overview.tenantPanel.emptyDetail")}
          />
          {onboardingSteps.length > 0 ? (
            <ol className="space-y-2" aria-label={t("overview.tenantPanel.onboardingAria")}>
              {onboardingSteps.map((step, index) => (
                <li
                  key={step.label}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#edf3fb] text-xs font-semibold text-[#123b70]"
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
                        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                        style={{ background: "var(--primary)" }}
                      >
                        {step.cta}
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
          {shortcuts}
          {helpCard}
        </>
      ) : (
        <>
          <section aria-labelledby="tenant-home-title">
            <DashboardSectionTitle
              id="tenant-home-title"
              title={t("overview.tenantPanel.homeTitle")}
            />
            <div className="grid gap-3 md:grid-cols-2">
              {data.contracts.map((contract) => (
                <Card key={contract.id} className="border-slate-200 shadow-none">
                  <CardHeader className="flex-row items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">{contract.property_name}</CardTitle>
                      <p className="mt-1 text-sm text-slate-600">
                        {contract.room_name.trim().startsWith("Phòng")
                          ? contract.room_name.trim()
                          : t("overview.tenantPanel.roomPrefix", {
                              room: contract.room_name.trim(),
                            })}
                        {contract.building_name ? ` · ${contract.building_name}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#edf3fb] px-2.5 py-1 text-xs font-medium text-[#123b70]">
                      {contract.status === "ENDING_SOON"
                        ? t("overview.tenantPanel.statusEndingSoon")
                        : t("overview.tenantPanel.statusActive")}
                    </span>
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-3 text-sm">
                    <p className="text-slate-600">
                      {fmt.date(contract.start_date)}
                      {contract.end_date
                        ? ` – ${fmt.date(contract.end_date)}`
                        : ` – ${t("overview.tenantPanel.noEndDate")}`}
                    </p>
                    <Link
                      href={workspaceHref(
                        "tenant",
                        `/account/contracts#contract-${contract.id}`,
                      )}
                      className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                    >
                      {t("overview.tenantPanel.viewContract")}
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section aria-labelledby="tenant-due-title">
            <DashboardSectionTitle
              id="tenant-due-title"
              title={t("overview.tenantPanel.dueTitle")}
            />
            {nextBill ? (
              <Card className="border-slate-200 shadow-none">
                <CardContent className="space-y-3 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-slate-600">
                        {nextBill.period} · {nextBill.property_name} · {nextBill.room_name}
                      </p>
                      <p className="mt-1 text-3xl font-semibold tracking-tight break-words text-[#123b70]">
                        {fmt.vnd(nextBill.remaining_amount)}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {t("overview.tenantPanel.dueLabel", {
                          due: fmt.date(nextBill.due_date),
                        })}
                      </p>
                    </div>
                  </div>
                  {paymentState?.kind === "pending" ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                      <p className="font-semibold">
                        {t("overview.tenantPanel.paymentPending", {
                          amount: fmt.vnd(paymentState.amount),
                        })}
                      </p>
                      <p className="mt-1 text-xs">
                        {t("overview.tenantPanel.paymentPendingHint")}
                      </p>
                    </div>
                  ) : paymentState?.kind === "rejected" ? (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                    >
                      <p className="font-semibold">
                        {t("overview.tenantPanel.paymentRejected")}
                      </p>
                      {paymentState.reason ? (
                        <p className="mt-1 text-xs">
                          {t("overview.tenantPanel.paymentRejectedReason", {
                            reason: paymentState.reason,
                          })}
                        </p>
                      ) : null}
                    </div>
                  ) : paymentState?.kind === "partial" ? (
                    <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                      {t("overview.tenantPanel.paymentPartial", {
                        amount: paymentState.paid,
                      })}
                    </p>
                  ) : null}
                  <p className="text-xs leading-5 text-slate-500">
                    {t("overview.tenantPanel.dueUtilities", {
                      elecAmount: fmt.vnd(nextBill.electricity_amount),
                      elecUsage: nextBill.electricity_usage,
                      waterAmount: fmt.vnd(nextBill.water_amount),
                      waterUsage: nextBill.water_usage,
                    })}
                  </p>
                  <Link
                    href={workspaceHref("tenant", `/bills/${nextBill.id}`)}
                    className="flex min-h-11 w-full items-center justify-center rounded-lg px-4 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:w-auto"
                    style={{ background: "var(--primary)" }}
                  >
                    {paymentState?.kind === "rejected"
                      ? t("overview.tenantPanel.viewBillRejected")
                      : t("overview.tenantPanel.viewBill")}
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-6">
                <p className="font-semibold text-emerald-900">
                  {t("overview.tenantPanel.noDueTitle")}
                </p>
                <Link
                  href={workspaceHref("tenant", "/bills")}
                  className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-[#123b70] hover:underline"
                >
                  {t("overview.tenantPanel.billsHistoryLink")}{" "}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="tenant-bills-title">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <DashboardSectionTitle
                id="tenant-bills-title"
                title={t("overview.tenantPanel.billsTitle")}
              />
              <Link
                href={workspaceHref("tenant", "/bills")}
                className="mb-4 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#123b70] hover:underline"
              >
                {t("overview.tenantPanel.allBills")}{" "}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            {data.bills.length === 0 ? (
              <DashboardEmpty
                title={t("overview.tenantPanel.billsEmptyTitle")}
                detail={t("overview.tenantPanel.billsEmptyDetail")}
              />
            ) : (
              <>
                <ul className="space-y-2 md:hidden">
                  {data.bills.map((bill) => (
                    <li
                      key={bill.id}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900">{bill.period}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {bill.property_name} · {bill.room_name}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {(BILL_STATUS_KEYS as readonly string[]).includes(bill.status)
                            ? t(`overview.tenantPanel.billStatuses.${bill.status}`)
                            : bill.status}
                        </span>
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold text-[#123b70]">
                            {fmt.vnd(bill.remaining_amount)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {t("overview.tenantPanel.dueLabel", {
                              due: fmt.date(bill.due_date),
                            })}
                          </p>
                        </div>
                        <Link
                          href={workspaceHref("tenant", `/bills/${bill.id}`)}
                          className="inline-flex min-h-10 items-center text-sm font-medium text-[#123b70] underline-offset-4 hover:underline"
                        >
                          {t("overview.tenantPanel.billDetailLink")}
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
                <Card className="hidden border-slate-200 shadow-none md:block">
                  <CardContent className="overflow-x-auto pt-5">
                    <table className="w-full min-w-[48rem] text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                        <tr>
                          <th className="pr-4 pb-3 font-medium">
                            {t("overview.tenantPanel.colPeriod")}
                          </th>
                          <th className="pr-4 pb-3 font-medium">
                            {t("overview.tenantPanel.colProperty")}
                          </th>
                          <th className="pr-4 pb-3 font-medium">
                            {t("overview.tenantPanel.colTotal")}
                          </th>
                          <th className="pr-4 pb-3 font-medium">
                            {t("overview.tenantPanel.colRemaining")}
                          </th>
                          <th className="pr-4 pb-3 font-medium">
                            {t("overview.tenantPanel.colDue")}
                          </th>
                          <th className="pb-3 font-medium">
                            {t("overview.tenantPanel.colStatus")}
                          </th>
                          <th className="pb-3 font-medium">
                            {t("overview.tenantPanel.colDetail")}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.bills.map((bill) => (
                          <tr key={bill.id}>
                            <th scope="row" className="py-3 pr-4 font-medium text-slate-900">
                              {bill.period}
                            </th>
                            <td className="py-3 pr-4 text-slate-700">
                              {bill.property_name} · {bill.room_name}
                            </td>
                            <td className="py-3 pr-4 text-slate-700">
                              {fmt.vnd(bill.total_amount)}
                            </td>
                            <td className="py-3 pr-4 font-medium text-slate-900">
                              {fmt.vnd(bill.remaining_amount)}
                            </td>
                            <td className="py-3 pr-4 text-slate-700">
                              {fmt.date(bill.due_date)}
                            </td>
                            <td className="py-3">
                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                {(BILL_STATUS_KEYS as readonly string[]).includes(bill.status)
                                  ? t(`overview.tenantPanel.billStatuses.${bill.status}`)
                                  : bill.status}
                              </span>
                            </td>
                            <td className="py-3">
                              <Link
                                href={workspaceHref("tenant", `/bills/${bill.id}`)}
                                className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                              >
                                {t("overview.tenantPanel.viewAndReport")}
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </>
            )}
          </section>

          {shortcuts}
          {helpCard}
        </>
      )}
    </div>
  );
}
