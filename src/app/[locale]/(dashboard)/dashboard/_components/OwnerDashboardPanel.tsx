"use client";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Megaphone, Plus, ReceiptText } from "lucide-react";
import { useTranslations } from "next-intl";
import { getOwnerDashboard } from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardError, DashboardLoading, DashboardSectionTitle } from "./DashboardUi";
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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PERIOD_RE = /^\d{4}-\d{2}$/;

export function OwnerDashboardPanel() {
  const t = useTranslations("dashboard");
  const fmt = useFormat();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [period, setPeriod] = useState(() => {
    const param = searchParams.get("period");
    return param && PERIOD_RE.test(param) ? param : currentPeriod();
  });
  const [propertyId, setPropertyId] = useState(() => {
    const param = searchParams.get("property_id");
    return param && UUID_RE.test(param) ? param : "";
  });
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

  const selectedProperty = data.properties.find((item) => item.id === propertyId);
  const viewingName = selectedProperty?.name ?? t("overview.ownerPanel.allPropertiesScope");

  const syncUrl = (nextPropertyId: string, nextPeriod: string) => {
    const params = new URLSearchParams();
    if (nextPropertyId) params.set("property_id", nextPropertyId);
    params.set("period", nextPeriod);
    router.replace(`${pathname}?${params.toString()}`);
  };

  /** Workspace-prefixed dashboard deep link with an optional query string. */
  const dash = (path: string, params: Record<string, string> = {}) =>
    workspaceHref(
      "owner",
      Object.keys(params).length ? `${path}?${new URLSearchParams(params).toString()}` : path,
    );
  const scoped: Record<string, string> = propertyId ? { property_id: propertyId } : {};

  const todayRows = [
    {
      key: "pendingReports",
      value: fmt.number(data.finance.pending_payment_reports),
      active: data.finance.pending_payment_reports > 0,
      href: dash("/payments", { status: "PENDING", ...scoped }),
    },
    {
      key: "overdueBills",
      value: fmt.vnd(data.finance.overdue_total),
      active: Number(data.finance.overdue_total) > 0,
      href: dash("/bills", { status: "OVERDUE", ...scoped }),
    },
    {
      key: "unpaidBills",
      value: fmt.number(data.finance.unpaid_bills),
      active: data.finance.unpaid_bills > 0,
      href: dash("/bills", scoped),
    },
    {
      key: "pendingInquiries",
      value: fmt.number(data.actions.pending_inquiries),
      active: data.actions.pending_inquiries > 0,
      href: dash("/property-inquiries", { status: "PENDING" }),
    },
    {
      key: "signedContracts",
      value: fmt.number(data.actions.signed_future_contracts),
      active: data.actions.signed_future_contracts > 0,
      href: dash("/contracts"),
    },
  ];

  const roomChips = [
    { key: "occupied", status: "OCCUPIED", count: data.occupancy.occupied_rooms },
    { key: "vacant", status: "VACANT", count: data.occupancy.vacant_rooms },
    { key: "reserved", status: "RESERVED", count: data.occupancy.reserved_rooms },
    { key: "maintenance", status: "MAINTENANCE", count: data.occupancy.maintenance_rooms },
  ] as const;

  const shortcuts = [
    { key: "addRoom", icon: Plus, href: dash("/rooms/create") },
    { key: "createBill", icon: FileText, href: dash("/bills/create") },
    {
      key: "viewPayments",
      icon: ReceiptText,
      href: dash("/payments", { status: "PENDING" }),
    },
    { key: "createListing", icon: Megaphone, href: dash("/property-listings/create") },
  ] as const;

  const helpCard = (
    <aside className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">{t("overview.ownerPanel.helpTitle")}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        {t("overview.ownerPanel.helpDetail")}
      </p>
      <Link
        href="/contact"
        className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-[#123b70] transition hover:border-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
      >
        {t("overview.ownerPanel.helpCta")}
      </Link>
    </aside>
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-lg font-semibold tracking-tight text-slate-900">
            {t("overview.ownerPanel.viewing", { name: viewingName })}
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
              onChange={(event) => {
                setPropertyId(event.target.value);
                syncUrl(event.target.value, period);
              }}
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
              onChange={(event) => {
                setPeriod(event.target.value);
                syncUrl(propertyId, event.target.value);
              }}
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
        <>
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              {t("overview.ownerPanel.emptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              {t("overview.ownerPanel.emptyDetail")}
            </p>
            <Link
              href={workspaceHref("owner", "/properties/create")}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
              style={{ background: "var(--primary)" }}
            >
              {t("overview.ownerPanel.emptyCta")}
            </Link>
          </div>
          {helpCard}
        </>
      ) : (
        <>
          {data.occupancy.total_rooms === 0 ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm font-medium text-amber-950">
                {t("overview.ownerPanel.noRoomsNotice")}
              </p>
              <Link
                href={dash(
                  propertyId ? `/properties/${propertyId}/rooms/create` : "/rooms/create",
                )}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                style={{ background: "var(--primary)" }}
              >
                {t("overview.ownerPanel.addRoomCta")}
              </Link>
            </div>
          ) : null}

          <section aria-labelledby="owner-today-title">
            <DashboardSectionTitle
              id="owner-today-title"
              title={t("overview.ownerPanel.todayTitle")}
            />
            <ul className="space-y-2">
              {todayRows.map((row) => (
                <li key={row.key}>
                  {row.active ? (
                    <Link
                      href={row.href}
                      className="group flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                    >
                      <span className="min-w-14 text-lg font-semibold text-[#123b70]">
                        {row.value}
                      </span>
                      <span className="flex-1 text-sm text-slate-800">
                        {t(`overview.ownerPanel.today.${row.key}`)}
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#123b70] group-hover:underline">
                        {t("overview.ownerPanel.today.view")}
                      </span>
                    </Link>
                  ) : (
                    <div className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
                      <span className="min-w-14 text-lg font-semibold text-slate-300">
                        {row.value}
                      </span>
                      <span className="flex-1 text-sm text-slate-500">
                        {t(`overview.ownerPanel.today.${row.key}`)}
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">
                        {t("overview.ownerPanel.today.nothingToDo")}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-3 md:grid-cols-2">
            <Link
              href={dash("/bills", { period, ...scoped })}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <p className="text-sm font-medium text-slate-600">
                {t("overview.ownerPanel.collectedTitle", { period })}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight break-words text-[#123b70]">
                {fmt.vnd(data.finance.collected_period)}
              </p>
            </Link>
            <Link
              href={dash("/bills", scoped)}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
            >
              <p className="text-sm font-medium text-slate-600">
                {t("overview.ownerPanel.outstandingTitle")}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight break-words text-[#123b70]">
                {fmt.vnd(data.finance.outstanding_total)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t("overview.ownerPanel.outstandingDetail", {
                  amount: fmt.vnd(data.finance.overdue_total),
                })}
              </p>
            </Link>
          </div>

          <section aria-labelledby="owner-rooms-title">
            <DashboardSectionTitle
              id="owner-rooms-title"
              title={t("overview.ownerPanel.roomsTitle")}
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {roomChips.map((chip) => (
                <Link
                  key={chip.key}
                  href={dash("/rooms", { status: chip.status, ...scoped })}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  <p className="text-sm font-medium text-slate-600">
                    {t(`overview.ownerPanel.roomStatus.${chip.key}`)}
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#123b70]">
                    {fmt.number(chip.count)}
                  </p>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              {t("overview.ownerPanel.roomsNote", { asOf: data.as_of })}
            </p>
            {data.occupancy.status_conflicts > 0 ? (
              <p
                role="status"
                className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              >
                {t("overview.portfolio.statusConflicts", {
                  count: data.occupancy.status_conflicts,
                })}
              </p>
            ) : null}
          </section>

          <section aria-labelledby="owner-shortcuts-title">
            <DashboardSectionTitle
              id="owner-shortcuts-title"
              title={t("overview.ownerPanel.shortcutsTitle")}
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {shortcuts.map((shortcut) => (
                <Link
                  key={shortcut.key}
                  href={shortcut.href}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-[#b7c8df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  <shortcut.icon aria-hidden="true" className="size-4 text-[#123b70]" />
                  {t(`overview.ownerPanel.shortcuts.${shortcut.key}`)}
                </Link>
              ))}
            </div>
          </section>

          {helpCard}

          <details className="rounded-xl border border-slate-200 bg-white">
            <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-semibold text-slate-900">
              {t("overview.ownerPanel.detailsTitle")}
            </summary>
            <div className="space-y-6 border-t border-slate-200 p-4">
              <PortfolioMetrics
                role="owner"
                occupancy={data.occupancy}
                currentResidents={data.current_residents}
                finance={data.finance}
                operations={data.operations}
                properties={data.properties}
                propertyOccupancy={data.property_occupancy}
              />
              <Card className="border-slate-200 shadow-none">
                <CardContent className="pt-4 text-sm leading-6 text-slate-600">
                  {t("overview.ownerPanel.footnote")}
                </CardContent>
              </Card>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
