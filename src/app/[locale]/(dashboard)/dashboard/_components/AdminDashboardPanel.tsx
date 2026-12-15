"use client";

import { personName } from "@/lib/utils";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Building2,
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  Gem,
  HandCoins,
  Inbox,
  Megaphone,
  PieChart as PieChartIcon,
  ReceiptText,
  ScrollText,
  Sparkles,
  TrendingUp,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getAdminDashboard } from "@/lib/api/dashboard";
import { useGetDashboardStatusConflicts } from "@/api/endpoints/dashboard";
import type { StatusConflictRow } from "@/api/models/statusConflictRow";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listOwnerApplications } from "@/lib/api/owner-applications";
import { billingQueryKeys, getBillingPayments } from "@/lib/api/billing";
import { useFormat } from "@/lib/i18n/use-format";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { PageHeading, Panel, StatusPill } from "@/components/dashboard/dashboard-kit";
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
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]";
const outlineButtonClass = `${actionButtonClass} border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50`;
const primaryButtonClass = `${actionButtonClass} bg-[#123b70] text-white shadow-sm hover:bg-[#0f3160]`;

/* Brand palette: HeyRoom navy + house orange, with semantic accents. */
const PALETTE = {
  navy: "#123b70",
  blue: "#3b82f6",
  orange: "#f5a33a",
  emerald: "#10b981",
  rose: "#f43f5e",
  violet: "#7c3aed",
  track: "#e2e8f0",
} as const;
const GROWTH_COLORS = {
  new_users: PALETTE.blue,
  new_owners: PALETTE.orange,
  new_contracts: PALETTE.navy,
} as const;
const PLAN_COLORS = ["#94a3b8", PALETTE.blue, PALETTE.navy, PALETTE.orange, PALETTE.violet];
const INQUIRY_COLORS = {
  PENDING: PALETTE.orange,
  ACCEPTED: PALETTE.blue,
  COMPLETED: PALETTE.emerald,
  DECLINED: "#cbd5e1",
} as const;
const TONES = {
  navy: { icon: "bg-[#123b70]/10 text-[#123b70]", line: PALETTE.navy },
  orange: { icon: "bg-orange-50 text-orange-600", line: PALETTE.orange },
  emerald: { icon: "bg-emerald-50 text-emerald-600", line: PALETTE.emerald },
  violet: { icon: "bg-violet-50 text-violet-600", line: PALETTE.violet },
  rose: { icon: "bg-rose-50 text-rose-600", line: PALETTE.rose },
  amber: { icon: "bg-amber-50 text-amber-600", line: PALETTE.orange },
} as const;
type Tone = keyof typeof TONES;

function monthShort(period: string, locale: string): string {
  const [year, month] = period.split("-").map(Number);
  if (locale.startsWith("vi")) return `T${month}`;
  return new Intl.DateTimeFormat(locale, { month: "short" }).format(
    new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1, 1)),
  );
}

function compact(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function AdminDashboardPanel() {
  const t = useTranslations("dashboard");
  const tBilling = useTranslations("billing");
  const tContent = useTranslations("content");
  const tListings = useTranslations("properties.propertyListings");
  const locale = useLocale();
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

  const months = (value: string) => monthShort(value, locale);
  const trend = data.finance.trend.map((row) => ({
    period: months(row.period),
    issued: Number(row.issued) || 0,
    collected: Number(row.collected) || 0,
  }));
  const growth = data.growth.map((row) => ({ ...row, label: months(row.period) }));
  const last = <T,>(rows: T[], back = 0) => rows[rows.length - 1 - back];
  const collectedNow = last(trend)?.collected ?? 0;
  const collectedPrev = last(trend, 1)?.collected ?? 0;
  const revenueNow = last(growth)?.platform_revenue ?? 0;
  const revenueTotal = growth.reduce((sum, row) => sum + row.platform_revenue, 0);
  const usersNow = last(growth)?.new_users ?? 0;
  const usersPrev = last(growth, 1)?.new_users ?? 0;
  const issuedNow = last(trend)?.issued ?? 0;
  const collectionRate = issuedNow > 0 ? Math.round((collectedNow / issuedNow) * 100) : null;
  const rooms = [
    { key: "occupied", value: data.occupancy.occupied_rooms, color: PALETTE.navy },
    { key: "reserved", value: data.occupancy.reserved_rooms, color: PALETTE.orange },
    { key: "maintenance", value: data.occupancy.maintenance_rooms, color: PALETTE.rose },
    { key: "vacant", value: data.occupancy.vacant_rooms, color: PALETTE.track },
  ];
  const occupancyRows = [...data.property_occupancy]
    .sort(
      (a, b) =>
        (b.rate_percent ?? 0) - (a.rate_percent ?? 0) || b.occupied_rooms - a.occupied_rooms,
    )
    .slice(0, 6);
  const inquiries = data.marketplace.inquiries.by_status;
  const inquiryTotal =
    inquiries.PENDING + inquiries.ACCEPTED + inquiries.DECLINED + inquiries.COMPLETED;
  const listings = data.marketplace.listings;
  const listingTotal = listings.DRAFT + listings.PUBLISHED + listings.ARCHIVED;
  const planTotal = data.plans.reduce((sum, plan) => sum + plan.owners, 0);
  const openQueue = queueRows.filter((row) => "count" in row && (row.count ?? 0) > 0);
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
  const tv = (key: string, values?: Record<string, string | number>) =>
    t(`overview.adminPanel.v2.${key}`, values);

  return (
    <div className="space-y-5">
      <PageHeading
        title={t("overview.adminPanel.pageTitle")}
        subtitle={t("overview.freshness", { time: fmt.dateTime(data.generated_at) })}
        actions={
          <>
            <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm">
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
              <Megaphone className="size-4" aria-hidden />{" "}
              {t("overview.adminPanel.actionSendNotification")}
            </Link>
            <Link href="/admin/audit-logs" className={outlineButtonClass}>
              <ScrollText className="size-4" aria-hidden />{" "}
              {t("overview.adminPanel.actionAuditLogs")}
            </Link>
            <Link href="/admin/owner-applications" className={primaryButtonClass}>
              <ClipboardCheck className="size-4" aria-hidden />{" "}
              {t("overview.adminPanel.actionReviewOwners")}
              {data.platform.pending_owner_applications > 0 && (
                <span className="rounded-full bg-white/20 px-1.5 text-xs">
                  {data.platform.pending_owner_applications}
                </span>
              )}
            </Link>
          </>
        }
      />

      {query.isError ? (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {t("overview.adminPanel.refreshError")}
        </p>
      ) : null}

      {/* Hero KPIs: each with its 6-month shape */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HeroCard
          icon={UsersRound}
          tone="navy"
          label={t("overview.adminPanel.kpi.users")}
          value={fmt.number(data.platform.users)}
          sub={t("overview.adminPanel.kpi.usersSub", {
            owners: data.platform.owners,
            residents: data.platform.residents,
          })}
          delta={{
            value: usersNow - usersPrev,
            label: tv("newThisMonth", { count: usersNow }),
          }}
          series={growth.map((row) => row.new_users)}
          href={workspaceHref("admin", "/accounts")}
        />
        <HeroCard
          icon={PieChartIcon}
          tone="orange"
          label={t("overview.adminPanel.kpi.occupancy")}
          value={
            data.occupancy.rate_percent === null ? "—" : `${data.occupancy.rate_percent}%`
          }
          sub={t("overview.adminPanel.kpi.occupancySub", {
            occupied: data.occupancy.occupied_rooms,
            vacant: data.occupancy.vacant_rooms,
          })}
          progress={data.occupancy.rate_percent ?? 0}
          href={workspaceHref("admin", "/properties")}
        />
        <HeroCard
          icon={Banknote}
          tone="emerald"
          label={t("overview.adminPanel.kpi.collected")}
          value={fmt.vnd(data.finance.collected_period)}
          sub={
            collectionRate === null
              ? t("overview.adminPanel.kpi.collectedSub", { period })
              : tv("collectionRate", { rate: collectionRate })
          }
          delta={
            collectedPrev > 0
              ? {
                  value: Math.round(((collectedNow - collectedPrev) / collectedPrev) * 100),
                  label: tv("vsLastMonth"),
                  percent: true,
                }
              : undefined
          }
          series={trend.map((row) => row.collected)}
          href={workspaceHref("admin", "/payments")}
        />
        <HeroCard
          icon={Sparkles}
          tone="violet"
          label={tv("platformRevenue")}
          value={fmt.vnd(revenueNow)}
          sub={tv("platformRevenueSub", { total: fmt.vnd(revenueTotal) })}
          series={growth.map((row) => row.platform_revenue)}
          href={workspaceHref("admin", "/service-plans")}
        />
      </div>

      {/* Attention strip */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AttentionTile
          icon={CircleAlert}
          tone="rose"
          label={t("overview.adminPanel.kpi.outstanding")}
          value={fmt.vnd(data.finance.outstanding_total)}
          sub={t("overview.adminPanel.kpi.outstandingSub", {
            amount: fmt.vnd(data.finance.overdue_total),
          })}
          href={workspaceHref("admin", "/bills?status=OVERDUE")}
        />
        <AttentionTile
          icon={HandCoins}
          tone="amber"
          label={t("overview.adminPanel.kpi.pendingReports")}
          value={fmt.number(data.finance.pending_payment_reports)}
          sub={t("overview.adminPanel.kpi.pendingReportsSub")}
          href={workspaceHref("admin", "/payments?status=PENDING")}
        />
        <AttentionTile
          icon={Building2}
          tone="navy"
          label={t("overview.adminPanel.kpi.properties")}
          value={fmt.number(data.properties.length)}
          sub={t("overview.adminPanel.kpi.propertiesSub", {
            rooms: data.occupancy.total_rooms,
          })}
          href={workspaceHref("admin", "/properties")}
        />
        <AttentionTile
          icon={Users}
          tone="emerald"
          label={t("overview.adminPanel.kpi.residents")}
          value={fmt.number(data.current_residents.people_present)}
          sub={t("overview.adminPanel.kpi.residentsSub", {
            guests: data.current_residents.guests_present,
          })}
          href={workspaceHref("admin", "/tenants")}
        />
      </div>

      {/* Money + rooms */}
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Panel
            title={t("overview.adminPanel.panelTrend")}
            icon={TrendingUp}
            subtitle={tv("trendSubtitle")}
            href={workspaceHref("admin", "/payments")}
            hrefLabel={t("overview.adminPanel.panelPayments")}
          >
            <div className="grid gap-4 px-5 pt-4 sm:grid-cols-3">
              <MiniStat label={tv("issued")} value={fmt.vnd(issuedNow)} dot={PALETTE.track} />
              <MiniStat
                label={tv("collected")}
                value={fmt.vnd(collectedNow)}
                dot={PALETTE.navy}
              />
              <MiniStat
                label={t("overview.adminPanel.kpi.outstanding")}
                value={fmt.vnd(data.finance.outstanding_total)}
                dot={PALETTE.rose}
              />
            </div>
            <div className="h-64 px-2 pt-2 pb-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="collectedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={PALETTE.navy} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={PALETTE.navy} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eef2f7" />
                  <XAxis
                    dataKey="period"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={56}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                    tickFormatter={(value: number) => compact(value, locale)}
                  />
                  <Tooltip
                    content={
                      <MoneyTooltip
                        format={fmt.vnd}
                        labels={{ issued: tv("issued"), collected: tv("collected") }}
                      />
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="issued"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    fill="transparent"
                  />
                  <Area
                    type="monotone"
                    dataKey="collected"
                    stroke={PALETTE.navy}
                    strokeWidth={2.5}
                    fill="url(#collectedFill)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel
          title={tv("roomsTitle")}
          icon={PieChartIcon}
          subtitle={tv("roomsSubtitle", { total: data.occupancy.total_rooms })}
        >
          <div className="flex flex-col items-center gap-4 px-5 py-4">
            <div className="relative size-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rooms.filter((row) => row.value > 0)}
                    dataKey="value"
                    nameKey="key"
                    innerRadius="70%"
                    outerRadius="100%"
                    paddingAngle={2}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {rooms
                      .filter((row) => row.value > 0)
                      .map((row) => (
                        <Cell key={row.key} fill={row.color} />
                      ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900">
                  {data.occupancy.rate_percent ?? 0}%
                </span>
                <span className="text-xs text-slate-500">{tv("occupied")}</span>
              </div>
            </div>
            <ul className="grid w-full grid-cols-2 gap-2">
              {rooms.map((row) => (
                <li
                  key={row.key}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                >
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: row.color }}
                    />
                    {tv(`room.${row.key}`)}
                  </span>
                  <span className="font-semibold text-slate-900">{row.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      {/* Growth + plans */}
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Panel title={tv("growthTitle")} icon={Activity} subtitle={tv("growthSubtitle")}>
            <div className="flex flex-wrap gap-4 px-5 pt-4 text-xs text-slate-600">
              {(["new_users", "new_owners", "new_contracts"] as const).map((key) => (
                <span key={key} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-sm"
                    style={{ background: GROWTH_COLORS[key] }}
                  />
                  {tv(`growth.${key}`)}
                </span>
              ))}
            </div>
            <div className="h-64 px-2 pt-2 pb-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={growth}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  barGap={3}
                  barCategoryGap="28%"
                >
                  <CartesianGrid vertical={false} stroke="#eef2f7" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    content={
                      <CountTooltip
                        labels={{
                          new_users: tv("growth.new_users"),
                          new_owners: tv("growth.new_owners"),
                          new_contracts: tv("growth.new_contracts"),
                        }}
                      />
                    }
                  />
                  {(["new_users", "new_owners", "new_contracts"] as const).map((key) => (
                    <Bar
                      key={key}
                      dataKey={key}
                      fill={GROWTH_COLORS[key]}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={22}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel
          title={tv("plansTitle")}
          icon={Gem}
          subtitle={tv("plansSubtitle", { count: planTotal })}
          href={workspaceHref("admin", "/service-plans")}
          hrefLabel={tv("plansTitle")}
        >
          <div className="space-y-4 px-5 py-4">
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
              {data.plans
                .filter((plan) => plan.owners > 0)
                .map((plan, index) => (
                  <span
                    key={plan.code}
                    style={{
                      width: `${(plan.owners / Math.max(planTotal, 1)) * 100}%`,
                      background: PLAN_COLORS[index % PLAN_COLORS.length],
                    }}
                    title={`${plan.name}: ${plan.owners}`}
                  />
                ))}
            </div>
            <ul className="space-y-2.5">
              {data.plans.map((plan, index) => (
                <li
                  key={plan.code}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="flex items-center gap-2 text-slate-700">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: PLAN_COLORS[index % PLAN_COLORS.length] }}
                    />
                    {plan.name}
                  </span>
                  <span className="text-slate-500">
                    <strong className="text-slate-900">{plan.owners}</strong> ·{" "}
                    {planTotal ? Math.round((plan.owners / planTotal) * 100) : 0}%
                  </span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl bg-gradient-to-br from-[#123b70] to-[#1f5aa6] p-4 text-white">
              <p className="text-xs text-white/70">{tv("revenue6m")}</p>
              <p className="mt-1 text-xl font-bold">{fmt.vnd(revenueTotal)}</p>
              <div className="mt-2 h-10">
                <Sparkline
                  values={growth.map((row) => row.platform_revenue)}
                  color="#f5a33a"
                  id="rev"
                />
              </div>
            </div>
          </div>
        </Panel>
      </div>

      {/* Operations */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel
          title={t("overview.adminPanel.queueTitle")}
          icon={ClipboardList}
          subtitle={tv("queueSubtitle", { count: openQueue.length })}
        >
          <ul className="grid grid-cols-2 gap-2 p-4">
            {queueRows
              .filter((row) => "count" in row)
              .map((row) => {
                const count = "count" in row ? row.count : undefined;
                const hot = (count ?? 0) > 0;
                return (
                  <li key={row.key}>
                    <Link
                      href={workspaceHref("admin", row.href)}
                      className={`flex h-full flex-col justify-between gap-2 rounded-xl border p-3 transition-colors hover:border-[#123b70]/40 ${hot ? "border-amber-200 bg-amber-50/60" : "border-slate-200 bg-white"}`}
                    >
                      <span className="text-xs leading-4 text-slate-600">
                        {t(`overview.adminPanel.queue.${row.key}.title`)}
                      </span>
                      {count === undefined ? (
                        <ArrowUpRight className="size-4 text-slate-400" aria-hidden />
                      ) : (
                        <span
                          className={`text-lg font-bold ${hot ? "text-amber-700" : "text-slate-300"}`}
                        >
                          {count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
          </ul>
          {(data.notifications.failed_7d + data.notifications.expired_7d > 0 ||
            data.audit.dead_letters > 0 ||
            data.occupancy.status_conflicts > 0) && (
            <div className="space-y-2 border-t border-slate-100 px-4 py-3 text-sm">
              {data.notifications.failed_7d + data.notifications.expired_7d > 0 && (
                <Link
                  href={workspaceHref("admin", "/platform-notifications")}
                  className="flex items-center gap-2 text-amber-700 hover:underline"
                >
                  <CircleAlert className="size-4" aria-hidden />
                  {t("overview.adminPanel.queue.notificationFailures.title", {
                    failed: data.notifications.failed_7d,
                    expired: data.notifications.expired_7d,
                  })}
                </Link>
              )}
              {data.audit.dead_letters > 0 && (
                <Link
                  href={workspaceHref("admin", "/audit-logs")}
                  className="flex items-center gap-2 text-amber-700 hover:underline"
                >
                  <CircleAlert className="size-4" aria-hidden />
                  {t("overview.adminPanel.queue.deadLetters.title", {
                    count: data.audit.dead_letters,
                  })}
                </Link>
              )}
              {data.occupancy.status_conflicts > 0 && (
                <button
                  type="button"
                  onClick={() => setConflictsOpen(true)}
                  className="flex items-center gap-2 text-amber-700 hover:underline"
                >
                  <CircleAlert className="size-4" aria-hidden />
                  {t("overview.adminPanel.queue.statusConflicts.title", {
                    count: data.occupancy.status_conflicts,
                  })}
                </button>
              )}
            </div>
          )}
        </Panel>

        <Panel
          title={tv("marketTitle")}
          icon={Inbox}
          subtitle={tv("marketSubtitle", { count: inquiryTotal })}
          href={workspaceHref("admin", "/property-inquiries")}
          hrefLabel={t("overview.adminPanel.panelInquiries")}
        >
          <div className="space-y-5 px-5 py-4">
            <div className="space-y-2.5">
              {(["PENDING", "ACCEPTED", "COMPLETED", "DECLINED"] as const).map((status) => (
                <Link
                  key={status}
                  href={workspaceHref("admin", `/property-inquiries?status=${status}`)}
                  className="block"
                >
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">
                      {tContent(`propertyInquiries.status.${status}`)}
                    </span>
                    <span className="font-semibold text-slate-900">{inquiries[status]}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${inquiryTotal ? (inquiries[status] / inquiryTotal) * 100 : 0}%`,
                        background: INQUIRY_COLORS[status],
                      }}
                    />
                  </div>
                </Link>
              ))}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {t("overview.adminPanel.panelListings")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((status) => (
                  <Link
                    key={status}
                    href={workspaceHref("admin", `/property-listings?status=${status}`)}
                    className="rounded-xl bg-slate-50 px-3 py-2.5 text-center hover:bg-slate-100"
                  >
                    <p className="text-lg font-bold text-slate-900">{listings[status]}</p>
                    <p className="text-[11px] text-slate-500">
                      {tListings(`status.${status}`)}
                    </p>
                  </Link>
                ))}
              </div>
              {listings.published_without_rentable_room > 0 && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                  <CircleAlert className="size-3.5" aria-hidden />
                  {t("overview.adminPanel.listingsPublishedWithoutRoom")}:{" "}
                  {listings.published_without_rentable_room}
                </p>
              )}
              {listingTotal === 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  {t("overview.adminPanel.panelEmpty")}
                </p>
              )}
            </div>
          </div>
        </Panel>

        <Panel
          title={t("overview.adminPanel.panelOccupancy")}
          icon={Building2}
          href={workspaceHref("admin", "/properties")}
          hrefLabel={t("overview.adminPanel.panelOccupancy")}
        >
          {occupancyRows.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-500">
              {t("overview.adminPanel.panelEmpty")}
            </p>
          ) : (
            <ul className="space-y-3.5 px-5 py-4">
              {occupancyRows.map((row) => {
                const rate =
                  row.rate_percent ??
                  (row.rentable_rooms ? (row.occupied_rooms / row.rentable_rooms) * 100 : 0);
                return (
                  <li key={row.property_id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate text-slate-700">{row.property_name}</span>
                      <span className="shrink-0 text-xs text-slate-500">
                        <strong className="text-slate-900">{row.occupied_rooms}</strong>/
                        {row.rentable_rooms} · {Math.round(rate)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-[#123b70] to-[#3b82f6]"
                        style={{ width: `${Math.max(rate, 2)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
              {data.property_occupancy.length > 6 && (
                <li>
                  <Link
                    href={workspaceHref("admin", "/properties")}
                    className="text-xs font-semibold text-[#123b70] hover:underline"
                  >
                    {t("overview.adminPanel.occupancyViewAll", {
                      count: data.property_occupancy.length,
                    })}
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Panel>
      </div>

      {/* Latest activity */}
      <div className="grid gap-4 lg:grid-cols-3">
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
            <EmptyState
              icon={ClipboardCheck}
              text={t("overview.adminPanel.panelApplicationsEmpty")}
            />
          ) : (
            <ul className="divide-y divide-slate-100 px-5 py-1">
              {applicationRows.map((row) => {
                const name = personName(row.applicant) || row.applicant?.email || row.user_id;
                return (
                  <li key={row.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#123b70]/10 text-sm font-semibold text-[#123b70]">
                      {String(name).slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{name}</p>
                      <p className="text-xs text-slate-500">{fmt.date(row.created_at)}</p>
                    </div>
                    <Link
                      href={workspaceHref("admin", "/owner-applications")}
                      className="text-xs font-semibold text-[#123b70] hover:underline"
                    >
                      {t("overview.adminPanel.rowView")}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <div className="lg:col-span-2">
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
              <EmptyState
                icon={ReceiptText}
                text={t("overview.adminPanel.panelPaymentsEmpty")}
              />
            ) : (
              <ul className="divide-y divide-slate-100 px-5 py-1">
                {paymentRows.map((row) => (
                  <li key={row.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                      <Banknote className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {row.resident_name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {row.bill_code} · {tBilling(`paymentMethod.${row.method}`)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-bold text-slate-900">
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
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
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
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          {t("overview.adminPanel.footerNote")}
        </p>
      </details>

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

function Sparkline({ values, color, id }: { values: number[]; color: string; id: string }) {
  const data = values.map((value, index) => ({ index, value }));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#spark-${id})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function HeroCard({
  icon: Icon,
  tone,
  label,
  value,
  sub,
  delta,
  series,
  progress,
  href,
}: {
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: string;
  sub: string;
  delta?: { value: number; label: string; percent?: boolean } | undefined;
  series?: number[];
  progress?: number;
  href: string;
}) {
  const up = (delta?.value ?? 0) >= 0;
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-24px_rgba(18,59,112,.45)] focus-visible:outline-2 focus-visible:outline-[#123b70]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className={`grid size-9 place-items-center rounded-xl ${TONES[tone].icon}`}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <p className="mt-3 truncate text-[26px] leading-8 font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
          >
            {up ? (
              <ArrowUpRight className="size-3" aria-hidden />
            ) : (
              <ArrowDownRight className="size-3" aria-hidden />
            )}
            {up ? "+" : ""}
            {delta.value}
            {delta.percent ? "%" : ""}
          </span>
        )}
        <span className="truncate text-slate-500">{delta ? delta.label : sub}</span>
      </div>
      {delta && <p className="mt-0.5 truncate text-xs text-slate-400">{sub}</p>}
      <div className="mt-auto pt-3">
        {progress !== undefined ? (
          <div className="h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full"
              style={{
                width: `${Math.min(100, Math.max(progress, 2))}%`,
                background: TONES[tone].line,
              }}
            />
          </div>
        ) : series ? (
          <div className="h-10">
            <Sparkline values={series} color={TONES[tone].line} id={tone} />
          </div>
        ) : null}
      </div>
    </Link>
  );
}

function AttentionTile({
  icon: Icon,
  tone,
  label,
  value,
  sub,
  href,
}: {
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: string;
  sub: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,.04)] transition-colors hover:border-[#123b70]/30 focus-visible:outline-2 focus-visible:outline-[#123b70]"
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONES[tone].icon}`}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs text-slate-500">{label}</span>
        <span className="block truncate text-base font-bold text-slate-900">{value}</span>
        <span className="block truncate text-[11px] text-slate-400">{sub}</span>
      </span>
    </Link>
  );
}

function MiniStat({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        <span className="size-2 rounded-full" style={{ background: dot }} />
        {label}
      </p>
      <p className="mt-0.5 truncate text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}

type TooltipPayload = {
  active?: boolean;
  label?: string;
  payload?: Array<{
    dataKey?: string | number;
    value?: number;
    color?: string;
    fill?: string;
  }>;
};

function MoneyTooltip({
  active,
  label,
  payload,
  format,
  labels,
}: TooltipPayload & { format: (value: number) => string; labels: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-slate-900">{label}</p>
      {payload.map((item) => (
        <p
          key={String(item.dataKey)}
          className="flex items-center justify-between gap-4 text-slate-600"
        >
          <span>{labels[String(item.dataKey)]}</span>
          <strong className="text-slate-900">{format(Number(item.value) || 0)}</strong>
        </p>
      ))}
    </div>
  );
}

function CountTooltip({
  active,
  label,
  payload,
  labels,
}: TooltipPayload & { labels: Record<string, string> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-slate-900">{label}</p>
      {payload.map((item) => (
        <p
          key={String(item.dataKey)}
          className="flex items-center justify-between gap-4 text-slate-600"
        >
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-sm"
              style={{ background: item.fill ?? item.color }}
            />
            {labels[String(item.dataKey)]}
          </span>
          <strong className="text-slate-900">{item.value}</strong>
        </p>
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}
