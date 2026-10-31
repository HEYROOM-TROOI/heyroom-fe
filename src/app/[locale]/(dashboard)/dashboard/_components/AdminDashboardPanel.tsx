"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, ClipboardCheck, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { getAdminDashboard } from "@/lib/api/dashboard";
import { useFormat } from "@/lib/i18n/use-format";
import { DashboardMetric, DashboardError, DashboardLoading } from "./DashboardUi";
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
      <section aria-labelledby="admin-platform-title">
        <h2 id="admin-platform-title" className="sr-only">
          {t("overview.adminPanel.srTitle")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
          <DashboardMetric
            label={t("overview.adminPanel.pendingApplicationsLabel")}
            value={data.platform.pending_owner_applications}
            detail={t("overview.adminPanel.pendingApplicationsDetail")}
            icon={ClipboardCheck}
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
      <p className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-950">
        {t("overview.adminPanel.footnote")}
      </p>
    </div>
  );
}
