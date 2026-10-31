"use client";

import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarClock, MessageSquareText } from "lucide-react";
import { useTranslations } from "next-intl";
import { getOwnerDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { Card, CardContent } from "@/components/ui/card";
import {
  DashboardEmpty,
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

export function OwnerDashboardPanel() {
  const t = useTranslations("dashboard");
  const fmt = useFormat();
  const [period, setPeriod] = useState(currentPeriod);
  const [propertyId, setPropertyId] = useState("");
  const query = useQuery({
    queryKey: ["dashboard", "owner", propertyId || null, period],
    queryFn: () =>
      getOwnerDashboard({ ...(propertyId ? { property_id: propertyId } : {}), period }),
    staleTime: 30_000,
  });

  if (query.isLoading)
    return <DashboardLoading label={t("overview.ownerPanel.loadingLabel")} />;
  if (query.isError && !query.data)
    return <DashboardError onRetry={() => void query.refetch()} />;
  const data = query.data;
  if (!data) return <DashboardError onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#b85e15] uppercase">
            {t("overview.ownerPanel.scopeEyebrow")}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t("overview.ownerPanel.updatedAt", {
              time: fmt.dateTime(data.generated_at),
              asOf: data.as_of,
              timezone: data.timezone,
            })}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="owner-property-filter"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              {t("overview.ownerPanel.propertyLabel")}
            </label>
            <select
              id="owner-property-filter"
              value={propertyId}
              onChange={(event) => setPropertyId(event.target.value)}
              className="h-10 w-full min-w-52 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none"
            >
              <option value="">{t("overview.ownerPanel.allProperties")}</option>
              {data.properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="owner-period-filter"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              {t("overview.ownerPanel.periodLabel")}
            </label>
            <input
              id="owner-period-filter"
              type="month"
              value={period}
              max={currentPeriod()}
              onChange={(event) => setPeriod(event.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#123b70] focus:ring-2 focus:ring-[#123b70]/20 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {query.isError ? (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {t("overview.ownerPanel.refreshError")}
        </p>
      ) : null}
      {data.properties.length === 0 ? (
        <DashboardEmpty
          title={t("overview.ownerPanel.emptyTitle")}
          detail={t("overview.ownerPanel.emptyDetail")}
        />
      ) : (
        <PortfolioMetrics
          role="owner"
          occupancy={data.occupancy}
          currentResidents={data.current_residents}
          finance={data.finance}
          operations={data.operations}
          properties={data.properties}
          propertyOccupancy={data.property_occupancy}
        />
      )}

      <section aria-labelledby="owner-action-title">
        <DashboardSectionTitle
          id="owner-action-title"
          title={t("overview.ownerPanel.actionsTitle")}
          description={t("overview.ownerPanel.actionsDescription")}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href={workspaceHref("owner", "/property-inquiries")}
            className="group flex min-h-24 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            <span className="flex items-center gap-3">
              <MessageSquareText aria-hidden="true" className="size-5 text-[#123b70]" />
              <span>
                <span className="block font-semibold text-slate-900">
                  {t("overview.ownerPanel.inquiriesTitle")}
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  {t("overview.ownerPanel.inquiriesDetail", {
                    count: data.actions.pending_inquiries,
                  })}
                </span>
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-slate-400 group-hover:text-[#123b70]"
            />
          </Link>
          <Link
            href={workspaceHref("owner", "/contracts")}
            className="group flex min-h-24 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            <span className="flex items-center gap-3">
              <CalendarClock aria-hidden="true" className="size-5 text-[#123b70]" />
              <span>
                <span className="block font-semibold text-slate-900">
                  {t("overview.ownerPanel.contractsTitle")}
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  {t("overview.ownerPanel.contractsDetail", {
                    count: data.actions.signed_future_contracts,
                  })}
                </span>
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-slate-400 group-hover:text-[#123b70]"
            />
          </Link>
        </div>
      </section>
      <Card className="border-slate-200 shadow-none">
        <CardContent className="pt-4 text-sm leading-6 text-slate-600">
          {t("overview.ownerPanel.footnote")}
        </CardContent>
      </Card>
    </div>
  );
}
