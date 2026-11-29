"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  ClipboardCheck,
  ClipboardList,
  FileText,
  LifeBuoy,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getAdminDashboard } from "@/lib/api/dashboard";
import { useFormat } from "@/lib/i18n/use-format";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";
import {
  DashboardMetric,
  DashboardError,
  DashboardLoading,
  DashboardSectionTitle,
} from "./DashboardUi";
import { PortfolioMetrics } from "./PortfolioMetrics";

function currentPeriod(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}`;
}

export function AdminDashboardPanel() {
  const t = useTranslations("dashboard");
  const tUnavailable = useTranslations("navigation.unavailable");
  const fmt = useFormat();
  const [period, setPeriod] = useState(currentPeriod);
  const query = useQuery({
    queryKey: ["dashboard", "admin", period],
    queryFn: () => getAdminDashboard({ period }),
    staleTime: 30_000,
  });

  if (query.isLoading)
    return <DashboardLoading label={t("overview.adminPanel.loadingLabel")} />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  const queueCards = [
    {
      key: "pendingApplications",
      href: "/owner-applications",
      icon: ClipboardCheck,
      count: data.platform.pending_owner_applications,
    },
    { key: "postReviews", href: "/post-reviews", icon: FileText },
    { key: "platformNotifications", href: "/platform-notifications", icon: Bell },
    { key: "auditLogs", href: "/audit-logs", icon: ClipboardList },
    { key: "owners", href: "/owners", icon: Building2 },
    { key: "accounts", href: "/accounts", icon: ShieldCheck },
  ] as const;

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

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            {t("overview.adminPanel.scopeEyebrow")}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t("overview.adminPanel.updatedAt", {
              time: fmt.dateTime(data.generated_at),
              asOf: data.as_of,
              timezone: data.timezone,
            })}
          </p>
        </div>
        <div>
          <label
            htmlFor="admin-period-filter"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            {t("overview.adminPanel.periodLabel")}
          </label>
          <input
            id="admin-period-filter"
            type="month"
            value={period}
            max={currentPeriod()}
            onChange={(event) => setPeriod(event.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none sm:w-48"
          />
        </div>
      </section>

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {t("overview.adminPanel.refreshError")}
        </p>
      ) : null}

      <section aria-labelledby="admin-queue-title">
        <DashboardSectionTitle
          id="admin-queue-title"
          title={t("overview.adminPanel.queueTitle")}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {queueCards.map((card) => {
            const Icon = card.icon;
            const count = "count" in card ? card.count : null;
            return (
              <Link
                key={card.key}
                href={workspaceHref("admin", card.href)}
                className="group flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-[#edf3fb] text-[#123b70]">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {count !== null ? (
                    <span
                      className={
                        count > 0
                          ? "text-2xl font-semibold text-amber-600"
                          : "text-2xl font-semibold text-slate-300"
                      }
                    >
                      {count}
                    </span>
                  ) : null}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {t(`overview.adminPanel.queue.${card.key}.title`)}
                </h3>
                <p className="text-xs leading-5 text-slate-600">
                  {t(`overview.adminPanel.queue.${card.key}.detail`, {
                    count: count ?? 0,
                  })}
                </p>
                {count === null ? (
                  <span className="mt-auto text-xs font-medium text-[#123b70] group-hover:underline">
                    {t("overview.adminPanel.queue.openList")}
                  </span>
                ) : null}
              </Link>
            );
          })}
          <div
            aria-disabled="true"
            aria-describedby="admin-queue-owner-support-reason"
            className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                <LifeBuoy aria-hidden="true" className="size-5" />
              </span>
              <UnavailableBadge />
            </div>
            <h3 className="text-sm font-semibold text-slate-500">
              {t("overview.adminPanel.queue.ownerSupport.title")}
            </h3>
            <p
              id="admin-queue-owner-support-reason"
              className="text-xs leading-5 text-slate-500"
            >
              {tUnavailable("reasons.ownerSupport")}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="admin-users-title">
        <DashboardSectionTitle
          id="admin-users-title"
          title={t("overview.adminPanel.usersSectionTitle")}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <DashboardMetric
            label={t("overview.adminPanel.usersLabel")}
            value={data.platform.users}
            detail={t("overview.adminPanel.usersDetail")}
            icon={Users}
          />
          <DashboardMetric
            label={t("overview.adminPanel.ownersLabel")}
            value={data.platform.owners}
            detail={t("overview.adminPanel.ownersDetail")}
            icon={Building2}
          />
          <DashboardMetric
            label={t("overview.adminPanel.residentsLabel")}
            value={data.platform.residents}
            detail={t("overview.adminPanel.residentsDetail")}
            icon={Users}
          />
        </div>
      </section>
      <PortfolioMetrics
        role="admin"
        occupancy={data.occupancy}
        currentResidents={data.current_residents}
        finance={data.finance}
        operations={data.operations}
        properties={data.properties}
        propertyOccupancy={data.property_occupancy}
      />
      <details className="rounded-xl border border-slate-200 bg-white">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-semibold text-slate-900">
          {t("overview.adminPanel.definitions.title")}
        </summary>
        <dl className="space-y-3 border-t border-slate-200 px-4 py-4 text-sm leading-6">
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
    </div>
  );
}
