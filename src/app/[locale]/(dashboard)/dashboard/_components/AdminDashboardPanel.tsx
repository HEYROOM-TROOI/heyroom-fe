"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Banknote,
  Building2,
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  HandCoins,
  Inbox,
  LifeBuoy,
  Megaphone,
  PieChart,
  ReceiptText,
  TrendingUp,
  Users,
  UsersRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getAdminDashboard } from "@/lib/api/dashboard";
import { useGetDashboardStatusConflicts } from "@/api/endpoints/dashboard";
import type { StatusConflictRow } from "@/api/models/statusConflictRow";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listOwnerApplications } from "@/lib/api/owner-applications";
import { billingQueryKeys, getBillingPayments } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";
import {
  BarList,
  KpiCard,
  ListRow,
  PageHeading,
  Panel,
  StatusPill,
} from "@/components/dashboard/dashboard-kit";
import { DashboardError, DashboardLoading } from "./DashboardUi";

function currentPeriod(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}`;
}

const paymentStatusTone = {
  CONFIRMED: "success",
  PENDING: "warning",
  FAILED: "danger",
  PARTIAL: "info",
  REFUNDED: "muted",
} as const;

const actionButtonClass =
  "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]";
const outlineButtonClass = `${actionButtonClass} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
const primaryButtonClass = `${actionButtonClass} bg-[#2563eb] text-white hover:bg-[#1d4ed8]`;

export function AdminDashboardPanel() {
  const t = useTranslations("dashboard");
  const tBilling = useTranslations("billing");
  const tContent = useTranslations("content");
  const tListings = useTranslations("properties.propertyListings");
  const tUnavailable = useTranslations("navigation.unavailable");
  const fmt = useFormat();
  const [period, setPeriod] = useState(currentPeriod);
  const query = useQuery({
    queryKey: ["dashboard", "admin", period],
    queryFn: () => getAdminDashboard({ period }),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
  const applicationsQuery = useQuery({
    queryKey: ["owner-applications", "dashboard", { status: "PENDING" }],
    queryFn: () => listOwnerApplications({ page: 1, pageSize: 5, status: "PENDING" }),
    staleTime: 30_000,
  });
  const paymentsQuery = useQuery({
    queryKey: [...billingQueryKeys.payments, { dashboard: "admin" }],
    queryFn: ({ signal }) => getBillingPayments({ page: 1, pageSize: 6 }, signal),
    staleTime: 30_000,
  });
  // Lazy: the platform conflict list only loads when the queue row is opened
  // and the occupancy projection actually reports conflicts.
  const [conflictsOpen, setConflictsOpen] = useState(false);
  const statusConflictsQuery = useGetDashboardStatusConflicts(undefined, {
    query: {
      enabled: conflictsOpen && Boolean(query.data?.occupancy.status_conflicts),
      staleTime: 30_000,
    },
  });

  if (query.isLoading)
    return <DashboardLoading label={t("overview.adminPanel.loadingLabel")} />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  const queueRows = [
    {
      key: "pendingApplications",
      href: "/owner-applications",
      count: data.platform.pending_owner_applications,
      sub: data.platform.oldest_pending_owner_application_at
        ? t("overview.adminPanel.queue.pendingApplications.oldest", {
            date: fmt.date(data.platform.oldest_pending_owner_application_at),
          })
        : undefined,
    },
    { key: "postReviews", href: "/post-reviews", count: data.content.pending_post_reviews },
    {
      key: "inquiriesPending",
      href: "/property-inquiries?status=PENDING",
      count: data.marketplace.inquiries.by_status.PENDING,
    },
    {
      key: "contractsPendingSignature",
      href: "/contracts?status=PENDING_SIGNATURE",
      count: data.contracts.pending_signature,
    },
    {
      key: "contractsSigned",
      href: "/contracts?status=SIGNED",
      count: data.contracts.signed_awaiting_activation,
    },
    {
      key: "contractsEnding",
      href: `/contracts?expiring_within_days=${data.contracts.window_days}`,
      count: data.contracts.ending_within_window,
    },
    { key: "platformNotifications", href: "/platform-notifications" },
    { key: "auditLogs", href: "/audit-logs" },
    { key: "owners", href: "/owners" },
    { key: "accounts", href: "/accounts" },
  ];

  const occupancyBars = [...data.property_occupancy]
    .sort(
      (left, right) =>
        right.occupied_rooms - left.occupied_rooms ||
        left.property_name.localeCompare(right.property_name),
    )
    .slice(0, 6)
    .map((row) => ({
      label: row.property_name,
      value:
        row.rate_percent ??
        (row.rentable_rooms > 0 ? (row.occupied_rooms / row.rentable_rooms) * 100 : 0),
      display: t("overview.adminPanel.kpi.occupancyBarDisplay", {
        occupied: row.occupied_rooms,
        rentable: row.rentable_rooms,
        rate: row.rate_percent ?? 0,
      }),
    }));

  const trendMax = Math.max(
    1,
    ...data.finance.trend.map((row) =>
      Math.max(Number(row.issued) || 0, Number(row.collected) || 0),
    ),
  );
  const trendBars = data.finance.trend.map((row) => ({
    label: row.period,
    value: ((Number(row.collected) || 0) / trendMax) * 100,
    display: t("overview.adminPanel.kpi.trendBarDisplay", {
      collected: fmt.vnd(row.collected),
      issued: fmt.vnd(row.issued),
    }),
  }));

  const metricDefinitions = [
    {
      term: t("overview.adminPanel.definitions.roomTerm"),
      definition: t("overview.adminPanel.definitions.roomDef", {
        asOf: data.as_of,
        timezone: data.timezone,
      }),
    },
    {
      term: t("overview.adminPanel.definitions.residentsTerm"),
      definition: t("overview.adminPanel.definitions.residentsDef"),
    },
    {
      term: t("overview.adminPanel.definitions.financeTerm"),
      definition: t("overview.adminPanel.definitions.financeDef", { period }),
    },
    {
      term: t("overview.adminPanel.definitions.trendTerm"),
      definition: t("overview.adminPanel.definitions.trendDef"),
    },
    {
      term: t("overview.adminPanel.definitions.usersTerm"),
      definition: t("overview.adminPanel.definitions.usersDef"),
    },
  ];

  const applicationRows = applicationsQuery.data?.data?.rows ?? [];
  const paymentRows = paymentsQuery.data?.data?.rows ?? [];

  return (
    <div className="space-y-6">
      <PageHeading
        title={t("overview.adminPanel.pageTitle")}
        subtitle={t("overview.adminPanel.pageSubtitle", {
          asOf: data.as_of,
        })}
        actions={
          <>
            <label className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700">
              <span className="text-xs font-medium text-slate-500">
                {t("overview.adminPanel.periodShort")}
              </span>
              <input
                type="month"
                value={period}
                max={currentPeriod()}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label={t("overview.adminPanel.periodLabel")}
                className="text-sm text-slate-900 outline-none"
              />
            </label>
            <Link href="/admin/platform-notifications" className={outlineButtonClass}>
              {t("overview.adminPanel.actionSendNotification")}
            </Link>
            <Link href="/admin/audit-logs" className={outlineButtonClass}>
              {t("overview.adminPanel.actionAuditLogs")}
            </Link>
            <Link href="/admin/owner-applications" className={primaryButtonClass}>
              {t("overview.adminPanel.actionReviewOwners")}
            </Link>
          </>
        }
      />

      <p className="text-xs text-slate-500">
        {t("overview.freshness", { time: fmt.dateTime(data.generated_at) })}
      </p>

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {t("overview.adminPanel.refreshError")}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          variant="solid"
          icon={Building2}
          iconTone="blue"
          label={t("overview.adminPanel.kpi.properties")}
          value={data.properties.length}
          sub={t("overview.adminPanel.kpi.propertiesSub", {
            rooms: data.occupancy.total_rooms,
          })}
        />
        <KpiCard
          variant="solid"
          icon={PieChart}
          iconTone="cyan"
          label={t("overview.adminPanel.kpi.occupancy")}
          value={
            data.occupancy.rate_percent === null ? "—" : `${data.occupancy.rate_percent}%`
          }
          sub={t("overview.adminPanel.kpi.occupancySub", {
            occupied: data.occupancy.occupied_rooms,
            vacant: data.occupancy.vacant_rooms,
          })}
        />
        <KpiCard
          variant="solid"
          icon={Users}
          iconTone="green"
          label={t("overview.adminPanel.kpi.residents")}
          value={data.current_residents.people_present}
          sub={t("overview.adminPanel.kpi.residentsSub", {
            guests: data.current_residents.guests_present,
          })}
        />
        <KpiCard
          variant="solid"
          icon={Banknote}
          iconTone="amber"
          label={t("overview.adminPanel.kpi.collected")}
          value={fmt.vnd(data.finance.collected_period)}
          sub={t("overview.adminPanel.kpi.collectedSub", { period })}
        />
        <KpiCard
          variant="solid"
          icon={CircleAlert}
          iconTone="red"
          label={t("overview.adminPanel.kpi.outstanding")}
          value={fmt.vnd(data.finance.outstanding_total)}
          sub={t("overview.adminPanel.kpi.outstandingSub", {
            amount: fmt.vnd(data.finance.overdue_total),
          })}
          href={workspaceHref("admin", "/bills?status=OVERDUE")}
        />
        <KpiCard
          variant="solid"
          icon={ClipboardCheck}
          iconTone="violet"
          label={t("overview.adminPanel.kpi.pendingApps")}
          value={data.platform.pending_owner_applications}
          sub={t("overview.adminPanel.kpi.pendingAppsSub")}
          href={workspaceHref("admin", "/owner-applications")}
        />
        <KpiCard
          variant="solid"
          icon={UsersRound}
          iconTone="slate"
          label={t("overview.adminPanel.kpi.users")}
          value={data.platform.users}
          sub={t("overview.adminPanel.kpi.usersSub", {
            owners: data.platform.owners,
            residents: data.platform.residents,
          })}
          href={workspaceHref("admin", "/accounts")}
        />
        <KpiCard
          variant="solid"
          icon={HandCoins}
          iconTone="teal"
          label={t("overview.adminPanel.kpi.pendingReports")}
          value={data.finance.pending_payment_reports}
          sub={t("overview.adminPanel.kpi.pendingReportsSub")}
          href={workspaceHref("admin", "/payments?status=PENDING")}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title={t("overview.adminPanel.panelOccupancy")}
          icon={Building2}
          href={workspaceHref("admin", "/properties")}
          hrefLabel={t("overview.adminPanel.panelOccupancy")}
        >
          {occupancyBars.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              {t("overview.adminPanel.panelEmpty")}
            </p>
          ) : (
            <>
              <BarList items={occupancyBars} tone="blue" />
              {data.property_occupancy.length > 6 ? (
                <Link
                  href={workspaceHref("admin", "/properties")}
                  className="block border-t border-slate-100 px-5 py-3 text-xs font-semibold text-[#2563eb] hover:underline focus-visible:outline-2 focus-visible:outline-[#2563eb]"
                >
                  {t("overview.adminPanel.occupancyViewAll", {
                    count: data.property_occupancy.length,
                  })}
                </Link>
              ) : null}
            </>
          )}
        </Panel>
        <Panel title={t("overview.adminPanel.panelTrend")} icon={TrendingUp}>
          {trendBars.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              {t("overview.adminPanel.panelEmpty")}
            </p>
          ) : (
            <BarList items={trendBars} tone="cyan" />
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title={t("overview.adminPanel.panelInquiries")}
          icon={Inbox}
          href={workspaceHref("admin", "/property-inquiries")}
          hrefLabel={t("overview.adminPanel.panelInquiries")}
        >
          <ul className="divide-y divide-slate-100 px-5 py-2">
            {(["PENDING", "ACCEPTED", "DECLINED", "COMPLETED"] as const).map((status) => (
              <li key={status} className="py-2.5">
                <ListRow
                  title={tContent(`propertyInquiries.status.${status}`)}
                  href={workspaceHref("admin", `/property-inquiries?status=${status}`)}
                  right={
                    <span
                      className={
                        status === "PENDING" &&
                        data.marketplace.inquiries.by_status[status] > 0
                          ? "text-sm font-bold text-amber-600"
                          : "text-sm font-semibold text-slate-700"
                      }
                    >
                      {data.marketplace.inquiries.by_status[status]}
                    </span>
                  }
                />
              </li>
            ))}
          </ul>
          {data.marketplace.inquiries.oldest_pending_at ? (
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              {t("overview.adminPanel.inquiriesOldest", {
                date: fmt.dateTime(data.marketplace.inquiries.oldest_pending_at),
              })}
            </p>
          ) : null}
        </Panel>
        <Panel
          title={t("overview.adminPanel.panelListings")}
          icon={Megaphone}
          href={workspaceHref("admin", "/property-listings")}
          hrefLabel={t("overview.adminPanel.panelListings")}
        >
          <ul className="divide-y divide-slate-100 px-5 py-2">
            {(["DRAFT", "PUBLISHED", "ARCHIVED"] as const).map((status) => (
              <li key={status} className="py-2.5">
                <ListRow
                  title={tListings(`status.${status}`)}
                  href={workspaceHref("admin", `/property-listings?status=${status}`)}
                  right={
                    <span className="text-sm font-semibold text-slate-700">
                      {data.marketplace.listings[status]}
                    </span>
                  }
                />
              </li>
            ))}
            {data.marketplace.listings.published_without_rentable_room > 0 ? (
              <li className="py-2.5">
                <ListRow
                  title={
                    <span className="inline-flex flex-wrap items-center gap-2 text-amber-700">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {t("overview.adminPanel.listingsPublishedWithoutRoom")}
                    </span>
                  }
                  href={workspaceHref("admin", "/property-listings?status=PUBLISHED")}
                  right={
                    <span className="text-sm font-bold text-amber-600">
                      {data.marketplace.listings.published_without_rentable_room}
                    </span>
                  }
                />
              </li>
            ) : null}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={t("overview.adminPanel.queueTitle")} icon={ClipboardList}>
          <ul className="divide-y divide-slate-100 px-5 py-2">
            {queueRows.map((row) => (
              <li key={row.key} className="py-2.5">
                <ListRow
                  title={t(`overview.adminPanel.queue.${row.key}.title`)}
                  sub={"sub" in row ? row.sub : undefined}
                  href={workspaceHref("admin", row.href)}
                  right={
                    "count" in row && row.count !== undefined ? (
                      <span
                        className={
                          row.count > 0
                            ? "text-sm font-bold text-amber-600"
                            : "text-sm font-semibold text-slate-300"
                        }
                      >
                        {row.count}
                      </span>
                    ) : (
                      <ArrowUpRight className="size-4 text-slate-400" aria-hidden="true" />
                    )
                  }
                />
              </li>
            ))}
            {data.notifications.failed_7d + data.notifications.expired_7d > 0 ? (
              <li className="py-2.5">
                <ListRow
                  title={
                    <span className="inline-flex flex-wrap items-center gap-2 text-amber-700">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {t("overview.adminPanel.queue.notificationFailures.title", {
                        failed: data.notifications.failed_7d,
                        expired: data.notifications.expired_7d,
                      })}
                    </span>
                  }
                  href={workspaceHref("admin", "/platform-notifications")}
                  right={<ArrowUpRight className="size-4 text-amber-500" aria-hidden="true" />}
                />
              </li>
            ) : null}
            {data.audit.dead_letters > 0 ? (
              <li className="py-2.5">
                <ListRow
                  title={
                    <span className="inline-flex flex-wrap items-center gap-2 text-amber-700">
                      <CircleAlert className="size-4" aria-hidden="true" />
                      {t("overview.adminPanel.queue.deadLetters.title", {
                        count: data.audit.dead_letters,
                      })}
                    </span>
                  }
                  href={workspaceHref("admin", "/audit-logs")}
                  right={<ArrowUpRight className="size-4 text-amber-500" aria-hidden="true" />}
                />
              </li>
            ) : null}
            {data.occupancy.status_conflicts > 0 ? (
              <li className="py-2.5">
                <button
                  type="button"
                  onClick={() => setConflictsOpen(true)}
                  className="-mx-2 block w-full rounded-lg px-2 py-1 text-left transition-colors outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40"
                >
                  <ListRow
                    title={
                      <span className="inline-flex flex-wrap items-center gap-2 text-amber-700">
                        <CircleAlert className="size-4" aria-hidden="true" />
                        {t("overview.adminPanel.queue.statusConflicts.title", {
                          count: data.occupancy.status_conflicts,
                        })}
                      </span>
                    }
                    right={
                      <ArrowUpRight className="size-4 text-amber-500" aria-hidden="true" />
                    }
                  />
                </button>
              </li>
            ) : null}
            <li className="py-2.5" aria-describedby="admin-queue-owner-support-reason">
              <ListRow
                title={
                  <span className="inline-flex flex-wrap items-center gap-2 text-slate-500">
                    <LifeBuoy className="size-4" aria-hidden="true" />
                    {t("overview.adminPanel.queue.ownerSupport.title")}
                  </span>
                }
                right={<UnavailableBadge />}
              />
              <p id="admin-queue-owner-support-reason" className="sr-only">
                {tUnavailable("reasons.ownerSupport")}
              </p>
            </li>
          </ul>
        </Panel>

        <Panel
          title={t("overview.adminPanel.panelApplications")}
          icon={ClipboardCheck}
          href={workspaceHref("admin", "/owner-applications")}
          hrefLabel={t("overview.adminPanel.panelApplications")}
        >
          {applicationsQuery.isLoading ? (
            <SkeletonRows />
          ) : applicationsQuery.isError ? (
            <PanelError onRetry={() => void applicationsQuery.refetch()} />
          ) : applicationRows.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              {t("overview.adminPanel.panelApplicationsEmpty")}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 px-5 py-2">
              {applicationRows.map((row) => {
                const applicant = row.applicant;
                const name =
                  [applicant?.first_name, applicant?.last_name].filter(Boolean).join(" ") ||
                  applicant?.email ||
                  row.user_id;
                return (
                  <li key={row.id} className="py-2.5">
                    <ListRow
                      title={name}
                      sub={fmt.date(row.created_at)}
                      right={
                        <Link
                          href={workspaceHref("admin", "/owner-applications")}
                          className="text-xs font-semibold text-[#2563eb] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
                        >
                          {t("overview.adminPanel.rowView")}
                        </Link>
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel
          title={t("overview.adminPanel.panelPayments")}
          icon={ReceiptText}
          href={workspaceHref("admin", "/payments")}
          hrefLabel={t("overview.adminPanel.panelPayments")}
        >
          {paymentsQuery.isLoading ? (
            <SkeletonRows />
          ) : paymentsQuery.isError ? (
            <PanelError onRetry={() => void paymentsQuery.refetch()} />
          ) : paymentRows.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              {t("overview.adminPanel.panelPaymentsEmpty")}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 px-5 py-2">
              {paymentRows.map((row) => (
                <li key={row.id} className="py-2.5">
                  <ListRow
                    title={row.resident_name}
                    sub={`${row.bill_code} · ${tBilling(`paymentMethod.${row.method}`)}`}
                    right={
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-sm font-bold text-emerald-600">
                          {fmt.vnd(row.amount)}
                        </span>
                        <StatusPill
                          tone={
                            paymentStatusTone[row.status as keyof typeof paymentStatusTone] ??
                            "muted"
                          }
                        >
                          {tBilling(`paymentStatus.${row.status}`)}
                        </StatusPill>
                      </div>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <details className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-5 text-sm font-semibold text-slate-900">
          {t("overview.adminPanel.definitions.title")}
        </summary>
        <dl className="space-y-3 border-t border-slate-100 px-5 py-4 text-sm leading-6">
          {metricDefinitions.map((item) => (
            <div
              key={item.term}
              className="sm:grid sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-4"
            >
              <dt className="font-medium text-slate-900">{item.term}</dt>
              <dd className="text-slate-600">{item.definition}</dd>
            </div>
          ))}
        </dl>
      </details>

      <p className="text-xs text-slate-500">{t("overview.adminPanel.footerNote")}</p>

      <Dialog open={conflictsOpen} onOpenChange={setConflictsOpen}>
        <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {t("overview.adminPanel.queue.statusConflicts.dialogTitle", {
                count: data.occupancy.status_conflicts,
              })}
            </DialogTitle>
          </DialogHeader>
          {statusConflictsQuery.isLoading ? (
            <p className="py-6 text-sm text-slate-500">
              {t("overview.adminPanel.queue.statusConflicts.loading")}
            </p>
          ) : statusConflictsQuery.isError ? (
            <p role="alert" className="py-6 text-sm text-red-700">
              {t("overview.adminPanel.panelError")}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {(
                (
                  statusConflictsQuery.data as unknown as
                    | { data?: { rows?: StatusConflictRow[] } }
                    | undefined
                )?.data?.rows ?? []
              ).map((row) => (
                <li key={row.room_id} className="py-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {row.room_name} · {row.property_name}
                    {row.building_name ? ` · ${row.building_name}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-slate-600">
                    {t(`overview.portfolio.conflictType.${row.conflict_type}`)}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs leading-5 text-slate-500">
            {t("overview.portfolio.conflictFooter")}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2 px-5 py-4" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-9 animate-pulse rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}

function PanelError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("dashboard");
  return (
    <p className="px-5 py-6 text-sm text-slate-500">
      {t("overview.adminPanel.panelError")}{" "}
      <button
        type="button"
        onClick={onRetry}
        className="font-semibold text-[#2563eb] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
      >
        {t("overview.ui.retry")}
      </button>
    </p>
  );
}
