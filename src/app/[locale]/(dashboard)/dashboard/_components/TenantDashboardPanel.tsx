"use client";

import { Link } from "@/i18n/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpRight,
  FileText,
  Lightbulb,
  Droplets,
  ReceiptText,
  Wrench,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { getTenantDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DashboardEmpty,
  DashboardError,
  DashboardLoading,
  DashboardMetric,
  DashboardSectionTitle,
  NotAvailableNote,
} from "./DashboardUi";

const BILL_STATUS_KEYS = ["ISSUED", "OVERDUE", "PAID"] as const;

export function TenantDashboardPanel() {
  const t = useTranslations("dashboard");
  const fmt = useFormat();
  const query = useQuery({
    queryKey: ["dashboard", "tenant"],
    queryFn: getTenantDashboard,
    staleTime: 30_000,
  });
  if (query.isLoading)
    return <DashboardLoading label={t("overview.tenantPanel.loadingLabel")} />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  const nextBill = data.next_due_bill;
  // B-07: explain the exact onboarding state instead of a generic empty box.
  const onboardingSteps: Array<{ label: string; actionLabel?: string }> = [];
  if (data.onboarding.pending_signature > 0) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingPendingSignature", {
        count: data.onboarding.pending_signature,
      }),
      actionLabel: t("overview.tenantPanel.onboardingOpenContracts"),
    });
  }
  if (data.onboarding.signed_pending_activation > 0) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingSignedPendingActivation", {
        count: data.onboarding.signed_pending_activation,
      }),
      actionLabel: t("overview.tenantPanel.onboardingOpenContracts"),
    });
  }
  if (data.onboarding.pending_invite) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingPendingInvite"),
    });
  }
  if (data.onboarding.pending_relationship_review) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingPendingReview"),
    });
  }
  if (
    !data.onboarding.linked_resident &&
    !data.onboarding.pending_invite &&
    !data.onboarding.pending_relationship_review
  ) {
    onboardingSteps.push({
      label: t("overview.tenantPanel.onboardingUnlinked"),
    });
  }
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
        <div className="space-y-3">
          <DashboardEmpty
            title={t("overview.tenantPanel.emptyTitle")}
            detail={t("overview.tenantPanel.emptyDetail")}
          />
          {onboardingSteps.length > 0 ? (
            <ul className="space-y-2" aria-label={t("overview.tenantPanel.onboardingAria")}>
              {onboardingSteps.map((step) => (
                <li
                  key={step.label}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
                >
                  <span>{step.label}</span>
                  {step.actionLabel ? (
                    <Link
                      href="/account/contracts"
                      className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                    >
                      {step.actionLabel}
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <section aria-labelledby="tenant-home-title">
          <DashboardSectionTitle
            id="tenant-home-title"
            title={t("overview.tenantPanel.homeTitle")}
            description={t("overview.tenantPanel.homeDescription")}
          />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardMetric
              label={t("overview.tenantPanel.activeContractsLabel")}
              value={data.contracts.length}
              detail={t("overview.tenantPanel.activeContractsDetail")}
              icon={FileText}
            />
            <DashboardMetric
              label={t("overview.tenantPanel.remainingLabel")}
              value={nextBill ? fmt.vnd(nextBill.remaining_amount) : "—"}
              detail={
                nextBill
                  ? t("overview.tenantPanel.nextDueDetail", {
                      period: nextBill.period,
                      due: fmt.date(nextBill.due_date),
                    })
                  : t("overview.tenantPanel.noDueBill")
              }
              icon={ReceiptText}
            />
            <DashboardMetric
              label={t("overview.tenantPanel.electricityLabel")}
              value={nextBill ? fmt.vnd(nextBill.electricity_amount) : "—"}
              detail={
                nextBill
                  ? t("overview.tenantPanel.electricityUsageDetail", {
                      usage: nextBill.electricity_usage,
                    })
                  : t("overview.tenantPanel.noBillToCompare")
              }
              icon={Lightbulb}
            />
            <DashboardMetric
              label={t("overview.tenantPanel.waterLabel")}
              value={nextBill ? fmt.vnd(nextBill.water_amount) : "—"}
              detail={
                nextBill
                  ? t("overview.tenantPanel.waterUsageDetail", { usage: nextBill.water_usage })
                  : t("overview.tenantPanel.noBillToCompare")
              }
              icon={Droplets}
            />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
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
      )}

      <section aria-labelledby="tenant-bills-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <DashboardSectionTitle
            id="tenant-bills-title"
            title={t("overview.tenantPanel.billsTitle")}
            description={t("overview.tenantPanel.billsDescription")}
          />
          <Link
            href={workspaceHref("tenant", "/bills")}
            className="mb-4 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-[#123b70] hover:underline"
          >
            {t("overview.tenantPanel.openBills")}{" "}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        {data.bills.length === 0 ? (
          <DashboardEmpty
            title={t("overview.tenantPanel.billsEmptyTitle")}
            detail={t("overview.tenantPanel.billsEmptyDetail")}
          />
        ) : (
          <Card className="border-slate-200 shadow-none">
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
                    <th className="pb-3 font-medium">{t("overview.tenantPanel.colStatus")}</th>
                    <th className="pb-3 font-medium">{t("overview.tenantPanel.colDetail")}</th>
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
                      <td className="py-3 pr-4 text-slate-700">{fmt.date(bill.due_date)}</td>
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
        )}
      </section>
      <section aria-labelledby="tenant-incidents-title">
        <DashboardSectionTitle
          id="tenant-incidents-title"
          title={t("overview.tenantPanel.incidentsTitle")}
          description={t("overview.tenantPanel.incidentsDescription")}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <DashboardMetric
            label={t("overview.tenantPanel.incidentsOpenLabel")}
            value={data.incidents.open}
            detail={t("overview.tenantPanel.incidentsOpenDetail", {
              count: data.incidents.total,
            })}
            icon={Wrench}
          />
          <DashboardMetric
            label={t("overview.tenantPanel.incidentsUrgentLabel")}
            value={data.incidents.urgent}
            detail={t("overview.tenantPanel.incidentsUrgentDetail")}
            icon={AlertTriangle}
          />
        </div>
      </section>
      <NotAvailableNote
        items={[
          t("overview.tenantPanel.notAvailable.incidentUpdates"),
          t("overview.tenantPanel.notAvailable.iotReadings"),
          t("overview.tenantPanel.notAvailable.aiAssistant"),
        ]}
      />
    </div>
  );
}
