"use client";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis } from "recharts";
import {
  AlertTriangle,
  Banknote,
  Building2,
  CalendarClock,
  ClipboardList,
  FileText,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { getOwnerDashboard } from "@/lib/api/dashboard";
import { useGetDashboardStatusConflicts } from "@/api/endpoints/dashboard";
import type { StatusConflictRow } from "@/api/models/statusConflictRow";
import { useAuthStore } from "@/lib/stores";
import { useGetRooms } from "@/api/endpoints/room";
import type { Room } from "@/api/models/room";
import { billingQueryKeys, getBillingPayments, getBillingSettings } from "@/lib/api/billing";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { OwnerOnboardingChecklist } from "./OwnerOnboardingChecklist";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import {
  BarList,
  KpiCard,
  ListRow,
  PageHeading,
  Panel,
  StatusPill,
  displayNameOf,
  vnDateLine,
  vnDaypart,
} from "@/components/dashboard/dashboard-kit";
import { DashboardError, DashboardLoading } from "./DashboardUi";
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

const ROOM_TILE_CLASS: Record<string, string> = {
  OCCUPIED: "bg-[#0f7b5f] text-white",
  VACANT: "border border-dashed border-slate-300 bg-white text-slate-500",
  RESERVED: "bg-amber-500 text-white",
  MAINTENANCE: "border border-amber-300 text-amber-800",
};
const ROOM_TILE_STYLE: Record<string, CSSProperties | undefined> = {
  MAINTENANCE: {
    backgroundImage:
      "repeating-linear-gradient(45deg,#fffbeb,#fffbeb 4px,#fde68a 4px,#fde68a 8px)",
  },
};
const LEGEND_SWATCH_CLASS: Record<string, string> = {
  OCCUPIED: "bg-[#0f7b5f]",
  VACANT: "border border-dashed border-slate-300 bg-white",
  RESERVED: "bg-amber-500",
  MAINTENANCE: "border border-amber-300",
};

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

export function OwnerDashboardPanel() {
  const t = useTranslations("dashboard");
  const tRooms = useTranslations("rooms");
  const tBilling = useTranslations("billing");
  const fmt = useFormat();
  const locale = useLocale();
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
    refetchOnWindowFocus: true,
  });
  // ponytail: pageSize 100 cap — footnote tells the owner to use the room list
  // for the full set when the map hits the cap.
  const roomsQuery = useGetRooms({
    page: 1,
    pageSize: 100,
    property_id: propertyId || undefined,
    sortField: "name",
    sortOrder: "asc",
  });
  const paymentsQuery = useQuery({
    queryKey: [...billingQueryKeys.payments, { dashboard: "owner", propertyId }],
    queryFn: ({ signal }) =>
      getBillingPayments(
        { page: 1, pageSize: 5, ...(propertyId ? { property_id: propertyId } : {}) },
        signal,
      ),
    staleTime: 30_000,
  });

  // OW-09: only fires for a single selected property — never for "Tất cả cơ sở".
  const billingSettingsQuery = useQuery({
    queryKey: propertyId
      ? billingQueryKeys.settings(propertyId)
      : ["billing-settings", "none"],
    queryFn: ({ signal }) => getBillingSettings(propertyId, signal),
    enabled: Boolean(propertyId),
    staleTime: 30_000,
  });

  // Only fires when the occupancy projection reports at least one conflict.
  const statusConflictsQuery = useGetDashboardStatusConflicts(
    propertyId ? { property_id: propertyId } : undefined,
    {
      query: {
        enabled: Boolean(query.data?.occupancy.status_conflicts),
        staleTime: 30_000,
      },
    },
  );

  const user = useAuthStore((state) => state.user);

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

  const todayRows: Array<{
    key: string;
    values?: Record<string, string | number>;
    value: string;
    active: boolean;
    failed?: boolean;
    href: string;
  }> = [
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
      href: dash("/rentals"),
    },
    {
      key: "signedContracts",
      value: fmt.number(data.actions.signed_future_contracts),
      active: data.actions.signed_future_contracts > 0,
      href: dash("/contracts"),
    },
    {
      key: "contractsPendingSignature",
      value: fmt.number(data.actions.pending_signature_contracts),
      active: data.actions.pending_signature_contracts > 0,
      href: dash("/contracts", { status: "PENDING_SIGNATURE", ...scoped }),
    },
    {
      key: "endingContracts",
      values: { days: data.actions.contract_expiry_window_days },
      value: fmt.number(data.actions.ending_contracts),
      active: data.actions.ending_contracts > 0,
      href: dash("/contracts", {
        expiring_within_days: String(data.actions.contract_expiry_window_days),
        ...scoped,
      }),
    },
    {
      key: "draftBills",
      value: fmt.number(data.actions.draft_bills),
      active: data.actions.draft_bills > 0,
      href: dash("/bills", { status: "DRAFT", period, ...scoped }),
    },
    {
      key: "billsAttention",
      value: fmt.number(data.actions.bills_needing_attention),
      active: data.actions.bills_needing_attention > 0,
      href: dash("/bills", { status: "DRAFT", period, ...scoped }),
    },
    {
      key: "contractsWithoutBill",
      value: fmt.number(data.actions.contracts_without_bill),
      active: data.actions.contracts_without_bill > 0,
      href: dash("/bills", { period, ...scoped }),
    },
    {
      key: "invitesOpen",
      value: fmt.number(data.actions.tenant_onboarding.invites_open),
      active: data.actions.tenant_onboarding.invites_open > 0,
      href: dash("/tenants"),
    },
    {
      key: "invitesExpired",
      value: fmt.number(data.actions.tenant_onboarding.invites_expired),
      active: data.actions.tenant_onboarding.invites_expired > 0,
      href: dash("/tenants"),
    },
    {
      key: "invitesDeliveryFailed",
      value: fmt.number(data.actions.tenant_onboarding.invites_delivery_failed),
      active: data.actions.tenant_onboarding.invites_delivery_failed > 0,
      href: dash("/tenants"),
    },
    {
      key: "accessPendingActivation",
      value: fmt.number(data.actions.tenant_onboarding.access_pending_activation),
      active: data.actions.tenant_onboarding.access_pending_activation > 0,
      href: dash("/tenants"),
    },
    {
      key: "vacantRoomsNoListing",
      value: fmt.number(data.actions.vacant_rooms_without_active_listing),
      active: data.actions.vacant_rooms_without_active_listing > 0,
      href: dash("/property-listings/create"),
    },
  ];

  // OW-09: billing-settings warnings. The BE returns defaults with null
  // fields when settings were never saved, so `null` data means "not
  // configured", and a failed request stays silent rather than erroring.
  const billingSettings = billingSettingsQuery.data?.data ?? null;
  const configWarnings = (
    [
      {
        key: "missingBankInfo",
        warn:
          !billingSettings?.bank_bin ||
          !billingSettings?.bank_account_number ||
          !billingSettings?.bank_account_name,
      },
      {
        key: "missingUnitPrices",
        warn:
          billingSettings?.electricity_unit_price == null ||
          billingSettings?.water_unit_price == null,
      },
    ] as const
  ).filter((warning) => Boolean(propertyId) && billingSettingsQuery.isSuccess && warning.warn);

  const helpBanner = (
    <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          {t("overview.ownerPanel.helpTitle")}
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">{t("overview.ownerPanel.helpDetail")}</p>
      </div>
      <Link href="/contact" className={outlineButtonClass}>
        {t("overview.ownerPanel.helpCta")}
      </Link>
    </aside>
  );

  const rooms = roomsQuery.data?.data?.rows ?? [];
  const roomsByProperty = new Map<string, Room[]>();
  for (const room of rooms) {
    const list = roomsByProperty.get(room.property_id) ?? [];
    list.push(room);
    roomsByProperty.set(room.property_id, list);
  }
  const knownPropertyIds = new Set(data.properties.map((p) => p.id));
  const propertyBlocks = [
    ...data.properties
      .filter((property) => roomsByProperty.has(property.id))
      .map((property) => ({ name: property.name, id: property.id })),
    ...[...roomsByProperty.keys()]
      .filter((id) => !knownPropertyIds.has(id))
      .map((id) => ({ name: id.slice(0, 8), id })),
  ];
  const roomStatusCounts = rooms.reduce<Record<string, number>>((acc, room) => {
    acc[room.status] = (acc[room.status] ?? 0) + 1;
    return acc;
  }, {});

  const trendData = data.finance.trend.map((row) => ({
    label: t("overview.ownerPanel.trendMonthLabel", {
      month: Number(row.period.slice(5)),
    }),
    period: row.period,
    value: Number(row.collected) || 0,
  }));
  const compactVnd = (value: number) =>
    new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);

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
      display: t("overview.ownerPanel.occupancyRoomsDisplay", {
        occupied: row.occupied_rooms,
        total: row.rentable_rooms,
      }),
    }));

  const agingTotal = data.finance.aging.reduce((sum, row) => sum + Number(row.amount), 0);
  const agingItems = data.finance.aging.map((row) => ({
    label: t(`overview.ownerPanel.agingBuckets.${row.bucket}`),
    value: agingTotal > 0 ? (Number(row.amount) / agingTotal) * 100 : 0,
    display: fmt.vnd(row.amount),
  }));

  const paymentRows = paymentsQuery.data?.data?.rows ?? [];

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrowDate={vnDateLine(locale)}
        title={t(`overview.greeting.${vnDaypart()}`, {
          name: displayNameOf(user?.fullName, user?.email),
        })}
        subtitle={
          selectedProperty
            ? t("overview.ownerPanel.subtitleToday", { name: viewingName })
            : t("overview.ownerPanel.subtitleAll")
        }
        actions={
          <>
            <Link
              href={dash("/payments", { status: "PENDING", ...scoped })}
              className={primaryButtonClass}
            >
              {t("overview.ownerPanel.shortcuts.viewPayments")}
            </Link>
            <Link href={dash("/bills/create")} className={outlineButtonClass}>
              {t("overview.ownerPanel.shortcuts.createBill")}
            </Link>
            <Link href={dash("/notifications/create")} className={outlineButtonClass}>
              {t("overview.ownerPanel.shortcuts.sendNotification")}
            </Link>
            <Link
              href={dash(
                propertyId ? `/properties/${propertyId}/rooms/create` : "/rooms/create",
              )}
              className={outlineButtonClass}
            >
              {t("overview.ownerPanel.addRoomCta")}
            </Link>
          </>
        }
      />

      <OwnerOnboardingChecklist
        roomCount={roomsQuery.data?.data?.count ?? 0}
        roomsLoading={roomsQuery.isLoading}
      />

      <p className="text-xs text-slate-500">
        {t("overview.freshness", { time: fmt.dateTime(data.generated_at) })}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="owner-property-filter"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white pl-4 text-sm"
        >
          <span className="text-xs font-medium text-slate-500">
            {t("overview.ownerPanel.scopeLabel")}
          </span>
          <select
            id="owner-property-filter"
            value={propertyId}
            onChange={(event) => {
              setPropertyId(event.target.value);
              syncUrl(event.target.value, period);
            }}
            aria-label={t("overview.ownerPanel.propertyLabel")}
            className="max-w-56 bg-transparent pr-3 text-sm font-medium text-slate-900 outline-none"
          >
            <option value="">{t("overview.ownerPanel.allProperties")}</option>
            {data.properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="owner-period-filter"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm"
        >
          <span className="text-xs font-medium text-slate-500">
            {t("overview.ownerPanel.periodShort")}
          </span>
          <input
            id="owner-period-filter"
            type="month"
            value={period}
            max={currentPeriod()}
            onChange={(event) => {
              setPeriod(event.target.value);
              syncUrl(propertyId, event.target.value);
            }}
            aria-label={t("overview.ownerPanel.periodLabel")}
            className="bg-transparent text-sm font-medium text-slate-900 outline-none"
          />
        </label>
      </div>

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
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              {t("overview.ownerPanel.emptyTitle")}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
              {t("overview.ownerPanel.emptyDetail")}
            </p>
            <Link
              href={workspaceHref("owner", "/properties/create")}
              className={`mt-5 ${primaryButtonClass}`}
            >
              {t("overview.ownerPanel.emptyCta")}
            </Link>
          </div>
          {helpBanner}
        </>
      ) : (
        <>
          {data.occupancy.total_rooms === 0 ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm font-medium text-amber-950">
                {t("overview.ownerPanel.noRoomsNotice")}
              </p>
              <Link
                href={dash(
                  propertyId ? `/properties/${propertyId}/rooms/create` : "/rooms/create",
                )}
                className={primaryButtonClass}
              >
                {t("overview.ownerPanel.addRoomCta")}
              </Link>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              variant="soft"
              icon={Banknote}
              iconTone="green"
              label={t("overview.ownerPanel.collectedTitle", { period })}
              value={fmt.vnd(data.finance.collected_period)}
              sub={t("overview.ownerPanel.kpiIssuedSub", {
                amount: fmt.vnd(data.finance.issued_period),
              })}
              href={dash("/bills", { period, ...scoped })}
            />
            <KpiCard
              variant="soft"
              icon={FileText}
              iconTone="amber"
              label={t("overview.ownerPanel.outstandingTitle")}
              value={fmt.vnd(data.finance.outstanding_total)}
              sub={
                Number(data.finance.overdue_total) > 0
                  ? t("overview.ownerPanel.kpiOverdueSub", {
                      amount: fmt.vnd(data.finance.overdue_total),
                    })
                  : t("overview.ownerPanel.kpiNoOverdue")
              }
              subTone={Number(data.finance.overdue_total) > 0 ? "warning" : "muted"}
              href={dash("/bills", scoped)}
            />
            <KpiCard
              variant="soft"
              icon={Building2}
              iconTone="green"
              label={t("overview.ownerPanel.kpiOccupancy")}
              value={
                data.occupancy.rate_percent === null ? "—" : `${data.occupancy.rate_percent}%`
              }
              sub={t("overview.ownerPanel.kpiOccupancySub", {
                occupied: data.occupancy.occupied_rooms,
                rentable: data.occupancy.rentable_rooms,
              })}
              progress={
                data.occupancy.rentable_rooms > 0
                  ? (data.occupancy.occupied_rooms / data.occupancy.rentable_rooms) * 100
                  : 0
              }
              href={dash("/rooms", { status: "OCCUPIED", ...scoped })}
            />
            <KpiCard
              variant="soft"
              icon={Wallet}
              iconTone="teal"
              label={t("overview.ownerPanel.kpiReports")}
              value={data.finance.pending_payment_reports}
              sub={t("overview.ownerPanel.kpiReportsSub")}
              href={dash("/payments", { status: "PENDING", ...scoped })}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Panel
                title={t("overview.ownerPanel.roomMapTitle")}
                subtitle={t("overview.ownerPanel.roomMapSubtitle")}
                href={dash("/rooms")}
                hrefLabel={t("overview.ownerPanel.roomMapTitle")}
              >
                {roomsQuery.isLoading ? (
                  <div className="space-y-2 px-5 py-4" aria-hidden="true">
                    {[0, 1, 2].map((index) => (
                      <div
                        key={index}
                        className="h-10 animate-pulse rounded-lg bg-slate-100"
                      />
                    ))}
                  </div>
                ) : rooms.length === 0 ? (
                  <div className="px-5 py-6">
                    <p className="text-sm text-slate-500">
                      {t("overview.ownerPanel.noRoomsNotice")}
                    </p>
                    <Link
                      href={dash(
                        propertyId
                          ? `/properties/${propertyId}/rooms/create`
                          : "/rooms/create",
                      )}
                      className={`mt-3 ${primaryButtonClass}`}
                    >
                      {t("overview.ownerPanel.addRoomCta")}
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 px-5 py-4">
                    {propertyBlocks.map((block) => {
                      const blockRooms = roomsByProperty.get(block.id) ?? [];
                      const occ = data.property_occupancy.find(
                        (row) => row.property_id === block.id,
                      );
                      const floors = new Map<number | null, Room[]>();
                      for (const room of blockRooms) {
                        const list = floors.get(room.floor) ?? [];
                        list.push(room);
                        floors.set(room.floor, list);
                      }
                      const floorKeys = [...floors.keys()].sort((a, b) => {
                        if (a === null) return 1;
                        if (b === null) return -1;
                        return b - a;
                      });
                      return (
                        <div key={block.id} className="rounded-xl bg-slate-50 p-3">
                          <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {block.name}
                            </p>
                            <p className="shrink-0 text-xs text-slate-500">
                              {t("overview.ownerPanel.kpiOccupancySub", {
                                occupied: occ?.occupied_rooms ?? 0,
                                rentable: occ?.total_rooms ?? blockRooms.length,
                              })}
                            </p>
                          </div>
                          <div className="space-y-1.5">
                            {floorKeys.map((floor) => (
                              <div key={floor ?? "none"} className="flex items-start gap-2">
                                <span className="mt-2 w-14 shrink-0 text-[11px] font-medium text-slate-500">
                                  {floor === null
                                    ? t("overview.ownerPanel.roomMapNoFloor")
                                    : t("overview.ownerPanel.roomMapFloor", { floor })}
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {(floors.get(floor) ?? []).map((room) => {
                                    const statusLabel = tRooms(`rooms.status.${room.status}`);
                                    const tileLabel = `${room.name} · ${statusLabel}`;
                                    return (
                                      <Link
                                        key={room.id}
                                        href={dash(`/rooms/${room.id}`)}
                                        title={tileLabel}
                                        aria-label={tileLabel}
                                        style={ROOM_TILE_STYLE[room.status]}
                                        className={cn(
                                          "flex h-10 min-w-14 items-center justify-center rounded-lg px-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]",
                                          ROOM_TILE_CLASS[room.status] ??
                                            "bg-slate-200 text-slate-600",
                                        )}
                                      >
                                        {room.name || room.code}
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3">
                      {(["OCCUPIED", "VACANT", "RESERVED", "MAINTENANCE"] as const).map(
                        (status) => (
                          <li
                            key={status}
                            className="flex items-center gap-1.5 text-xs text-slate-600"
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "inline-block size-3 rounded",
                                LEGEND_SWATCH_CLASS[status] ?? "bg-slate-200",
                              )}
                              style={ROOM_TILE_STYLE[status]}
                            />
                            {tRooms(`rooms.status.${status}`)}{" "}
                            <span className="font-semibold">
                              {roomStatusCounts[status] ?? 0}
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                    <p className="text-xs leading-5 text-slate-500">
                      {t("overview.ownerPanel.roomMapNote", { asOf: data.as_of })}
                      {rooms.length === 100
                        ? ` ${t("overview.ownerPanel.roomMapCapped")}`
                        : ""}
                    </p>
                    {data.occupancy.status_conflicts > 0 ? (
                      <div
                        role="status"
                        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3"
                      >
                        <p className="text-sm font-medium text-amber-900">
                          {t("overview.portfolio.statusConflicts", {
                            count: data.occupancy.status_conflicts,
                          })}
                        </p>
                        <ul className="mt-2 space-y-2">
                          {(
                            (
                              statusConflictsQuery.data as unknown as
                                | { data?: { rows?: StatusConflictRow[] } }
                                | undefined
                            )?.data?.rows ?? []
                          )
                            .slice(0, 10)
                            .map((row) => (
                              <li key={row.room_id} className="text-sm">
                                <Link
                                  href={dash(`/rooms/${row.room_id}`)}
                                  className="font-medium text-amber-900 underline-offset-4 hover:underline"
                                >
                                  {row.room_name} · {row.property_name}
                                </Link>
                                <p className="text-xs leading-5 text-amber-800">
                                  {t(`overview.portfolio.conflictType.${row.conflict_type}`)}
                                </p>
                              </li>
                            ))}
                        </ul>
                        <p className="mt-2 text-xs leading-5 text-amber-800">
                          {t("overview.portfolio.conflictFooter")}
                        </p>
                      </div>
                    ) : null}
                  </div>
                )}
              </Panel>
            </div>

            <Panel
              title={t("overview.ownerPanel.trendTitle")}
              subtitle={t("overview.ownerPanel.trendSubtitle")}
              icon={TrendingUp}
              bodyClassName="px-3 py-4"
            >
              {trendData.every((entry) => entry.value === 0) ? (
                <p className="px-5 py-10 text-center text-sm text-slate-500">
                  {t("overview.ownerPanel.trendEmpty")}
                </p>
              ) : (
                <div role="img" aria-label={t("overview.ownerPanel.trendAria")}>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart
                      data={trendData}
                      barSize={26}
                      margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
                    >
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                        width={44}
                        tickFormatter={compactVnd}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {trendData.map((entry, index) => (
                          <Cell
                            key={entry.period}
                            fill={index === trendData.length - 1 ? "#0f7b5f" : "#a8d8c4"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <table className="sr-only">
                    <tbody>
                      {trendData.map((entry) => (
                        <tr key={entry.period}>
                          <td>{entry.period}</td>
                          <td>{fmt.vnd(entry.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Panel title={t("overview.ownerPanel.todayTitle")} icon={ClipboardList}>
              <ul className="divide-y divide-slate-100 px-5 py-2">
                {todayRows.map((row) => (
                  <li key={row.key} className="py-2.5">
                    {row.active ? (
                      <ListRow
                        title={t(`overview.ownerPanel.today.${row.key}`, row.values)}
                        href={row.href}
                        right={
                          <span className="text-sm font-bold text-[#0f7b5f]">{row.value}</span>
                        }
                      />
                    ) : (
                      <ListRow
                        title={
                          <span className="text-slate-400">
                            {t(`overview.ownerPanel.today.${row.key}`, row.values)}
                          </span>
                        }
                        right={
                          <span className="text-xs font-medium text-slate-400">
                            {row.failed ? "—" : t("overview.ownerPanel.today.done")}
                          </span>
                        }
                      />
                    )}
                  </li>
                ))}
                {configWarnings.map((warning) => (
                  <li key={warning.key} className="py-2.5">
                    <ListRow
                      title={
                        <span className="text-amber-700">
                          {t(`overview.ownerPanel.today.${warning.key}`)}
                        </span>
                      }
                      href={dash("/bills/settings", scoped)}
                      right={<AlertTriangle className="size-4 text-amber-500" />}
                    />
                  </li>
                ))}
              </ul>
              {data.actions.upcoming_viewings.count > 0 ? (
                <div className="border-t border-slate-100 px-5 py-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    {t("overview.ownerPanel.today.viewingsTitle", {
                      count: data.actions.upcoming_viewings.count,
                    })}
                  </p>
                  <ul className="space-y-1">
                    {data.actions.upcoming_viewings.items.map((viewing) => (
                      <li key={viewing.id}>
                        <ListRow
                          title={fmt.dateTime(viewing.preferred_at.replace(" ", "T"))}
                          sub={
                            viewing.room_name
                              ? `${viewing.property_name} · ${viewing.room_name}`
                              : viewing.property_name
                          }
                          href={dash("/rentals")}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Panel>

            <Panel
              title={t("overview.ownerPanel.paymentsTitle")}
              icon={Banknote}
              href={dash("/payments")}
              hrefLabel={t("overview.ownerPanel.paymentsTitle")}
            >
              {paymentsQuery.isLoading ? (
                <div className="space-y-2 px-5 py-4" aria-hidden="true">
                  {[0, 1, 2].map((index) => (
                    <div key={index} className="h-9 animate-pulse rounded-lg bg-slate-100" />
                  ))}
                </div>
              ) : paymentsQuery.isError ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  {t("overview.adminPanel.panelError")}{" "}
                  <button
                    type="button"
                    onClick={() => void paymentsQuery.refetch()}
                    className="font-semibold text-[#2563eb] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
                  >
                    {t("overview.ui.retry")}
                  </button>
                </p>
              ) : paymentRows.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  {t("overview.ownerPanel.paymentsEmpty")}
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 px-5 py-2">
                  {paymentRows.map((row) => (
                    <li key={row.id} className="py-2.5">
                      <ListRow
                        title={row.resident_name}
                        sub={t("overview.ownerPanel.paymentsRowSub", {
                          date: fmt.date(row.paid_at ?? row.created_at),
                          method: tBilling(`paymentMethod.${row.method}`),
                        })}
                        right={
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-sm font-bold text-emerald-700">
                              {fmt.vnd(row.amount)}
                            </span>
                            <StatusPill
                              tone={
                                paymentStatusTone[
                                  row.status as keyof typeof paymentStatusTone
                                ] ?? "muted"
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

            <Panel title={t("overview.ownerPanel.propertyStatusTitle")} icon={Building2}>
              {occupancyBars.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  {t("overview.adminPanel.panelEmpty")}
                </p>
              ) : (
                <BarList items={occupancyBars} tone="green" />
              )}
            </Panel>

            <Panel
              title={t("overview.ownerPanel.agingTitle")}
              subtitle={t("overview.ownerPanel.agingSubtitle")}
              icon={Wallet}
            >
              {agingItems.every((item) => item.value === 0) ? (
                <p className="px-5 py-6 text-sm text-slate-500">
                  {t("overview.ownerPanel.agingEmpty")}
                </p>
              ) : (
                <BarList items={agingItems} tone="amber" />
              )}
            </Panel>
          </div>

          {helpBanner}

          <details className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)]">
            <summary className="flex min-h-11 cursor-pointer items-center px-5 text-sm font-semibold text-slate-900">
              {t("overview.ownerPanel.detailsTitle")}
            </summary>
            <div className="space-y-6 border-t border-slate-100 p-4">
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
