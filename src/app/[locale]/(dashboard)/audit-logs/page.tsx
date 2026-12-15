"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Download,
  RotateCcw,
  Shield,
  ClipboardList,
  Activity,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AuditLogItem } from "@/api/models";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetAuditLogs } from "@/api/endpoints/audit-logs";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useFormat } from "@/lib/i18n/use-format";
import { useTranslations } from "next-intl";
import {
  ACTION_OPTIONS,
  SEVERITY_OPTIONS,
  MODULE_OPTIONS,
  getActionConfig,
  getModuleConfig,
  getSeverityConfig,
} from "./_constants";
import type { SelectOption } from "./_types";

/** Services that pass no description get the action code lower-cased; that adds nothing next to the action badge. */
const ownDescription = (log: { action: string; description?: string | null }) =>
  log.description && log.description !== log.action.replace(/_/g, " ").toLowerCase()
    ? log.description
    : null;

export default function AuditLogsPage() {
  const t = useTranslations("content");
  const fmt = useFormat();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  // Business events and the raw API trail answer different questions; keep them apart by default.
  const [view, setView] = useState<"business" | "api" | "all">("business");
  const [requestId, setRequestId] = useState("");
  const [selected, setSelected] = useState<AuditLogItem | null>(null);
  const debouncedSearch = useDebounce(search, 500);

  // Option labels resolve from i18n keys at render time.
  const moduleOptions: SelectOption[] = useMemo(
    () => MODULE_OPTIONS.map(({ value, labelKey }) => ({ value, label: t(labelKey) })),
    [t],
  );
  const actionOptions: SelectOption[] = useMemo(
    () => ACTION_OPTIONS.map(({ value, labelKey }) => ({ value, label: t(labelKey) })),
    [t],
  );
  const severityOptions: SelectOption[] = useMemo(
    () => SEVERITY_OPTIONS.map(({ value, labelKey }) => ({ value, label: t(labelKey) })),
    [t],
  );

  const filters = useMemo(() => {
    const parts: string[] = [];

    if (requestId) parts.push(`request_id==${requestId}`);
    else if (view === "business") parts.push("module!=API");
    else if (view === "api") parts.push("module==API");
    if (debouncedSearch) {
      parts.push(`description@=${debouncedSearch}`);
    }
    if (moduleFilter) parts.push(`module==${moduleFilter}`);
    if (actionFilter) parts.push(`action==${actionFilter}`);
    if (severityFilter) parts.push(`severity==${severityFilter}`);
    if (dateFrom) parts.push(`created_at>=${dateFrom}T00:00:00Z`);
    if (dateTo) parts.push(`created_at<=${dateTo}T23:59:59Z`);

    return parts.length > 0 ? parts.join(",") : undefined;
  }, [
    debouncedSearch,
    moduleFilter,
    actionFilter,
    severityFilter,
    dateFrom,
    dateTo,
    view,
    requestId,
  ]);

  const { data, isLoading, isError, refetch } = useGetAuditLogs(
    {
      page,
      pageSize: 20,
      sortField: "created_at",
      sortOrder: "desc",
      filters,
    },
    {
      query: {
        staleTime: 0,
        refetchOnMount: "always",
      },
    },
  );

  const logs = useMemo(() => data?.data?.rows ?? [], [data?.data?.rows]);
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  // Severity cards count the whole filtered result on the server, not just the visible page.
  const bySeverity = data?.data?.by_severity ?? {};
  const summaryStats = {
    total,
    critical: bySeverity.CRITICAL ?? 0,
    high: bySeverity.HIGH ?? 0,
  };

  const hasActiveFilters =
    search || moduleFilter || actionFilter || severityFilter || dateFrom || dateTo;

  const handleReset = () => {
    setSearch("");
    setModuleFilter("");
    setActionFilter("");
    setSeverityFilter("");
    setDateFrom("");
    setDateTo("");
    setRequestId("");
    setPage(1);
  };

  const handleExport = () => {
    // Build export URL with current filters
    const params = new URLSearchParams();
    if (filters) params.set("filters", filters);
    params.set("maxRecords", "10000");
    const exportUrl = `/api/v1/audit-logs/export/csv?${params.toString()}`;

    // Trigger download
    window.open(exportUrl, "_blank");
  };

  return (
    <DataTablePage
      title={t("auditLogs.title")}
      description={t("auditLogs.description")}
      icon={<Shield className="h-5 w-5" />}
      breadcrumbs={[
        { label: t("auditLogs.breadcrumbs.home"), href: "/dashboard" },
        { label: t("auditLogs.title") },
      ]}
      summaryCards={[
        {
          label: t("auditLogs.summary.total"),
          value: summaryStats.total,
          icon: <ClipboardList className="h-5 w-5" />,
          accent: "primary",
        },
        {
          label: t("auditLogs.summary.critical"),
          value: summaryStats.critical,
          icon: <AlertTriangle className="h-5 w-5" />,
          accent: "danger",
        },
        {
          label: t("auditLogs.summary.high"),
          value: summaryStats.high,
          icon: <Activity className="h-5 w-5" />,
          accent: "warning",
        },
        {
          label: t("auditLogs.summary.normal"),
          value: Math.max(0, summaryStats.total - summaryStats.critical - summaryStats.high),
          icon: <Info className="h-5 w-5" />,
          accent: "neutral",
        },
      ]}
      actions={
        isError ? (
          <Button
            variant="outline"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={() => void refetch()}
          >
            {t("auditLogs.actions.retry")}
          </Button>
        ) : (
          <Button
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
          >
            {t("auditLogs.actions.exportCsv")}
          </Button>
        )
      }
      filters={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist">
            {(["business", "api", "all"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key && !requestId}
                onClick={() => {
                  setView(key);
                  setRequestId("");
                  setPage(1);
                }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${view === key && !requestId ? "bg-[#123b70] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {t(`auditLogs.views.${key}`)}
              </button>
            ))}
            {requestId && (
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-sm text-amber-900">
                {t("auditLogs.filters.requestId")}{" "}
                <code className="font-mono text-xs">{requestId.slice(0, 8)}</code>
                <button
                  type="button"
                  onClick={() => setRequestId("")}
                  aria-label={t("auditLogs.actions.clearRequest")}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder={t("auditLogs.filters.searchPlaceholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              options={moduleOptions}
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="w-40"
            />
            <Select
              options={actionOptions}
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-40"
            />
            <Select
              options={severityOptions}
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-40"
            />
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-36"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-36"
            />
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={handleReset}
              >
                {t("auditLogs.actions.reset")}
              </Button>
            )}
          </div>
        </div>
      }
      isLoading={isLoading}
      hasError={isError}
      isEmpty={!isLoading && !isError && logs.length === 0}
      emptyTitle={t("auditLogs.empty.title")}
      emptyDescription={t("auditLogs.empty.description")}
      emptyIcon={<Shield className="h-7 w-7 text-gray-400" />}
      pagination={
        totalPages > 1
          ? { page, pageSize, total, totalPages, onPageChange: setPage }
          : undefined
      }
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("auditLogs.table.actor")}</TableHead>
              <TableHead>{t("auditLogs.table.action")}</TableHead>
              <TableHead>{t("auditLogs.table.module")}</TableHead>
              <TableHead>{t("auditLogs.table.description")}</TableHead>
              <TableHead>{t("auditLogs.table.ip")}</TableHead>
              <TableHead>{t("auditLogs.table.severity")}</TableHead>
              <TableHead>{t("auditLogs.table.time")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => {
              const action = getActionConfig(log.action);
              const moduleInfo = getModuleConfig(log.module);
              const severity = getSeverityConfig(log.severity);

              return (
                <TableRow
                  key={log.id}
                  className="cursor-pointer hover:bg-slate-50"
                  tabIndex={0}
                  onClick={() => setSelected(log)}
                  onKeyDown={(event) => event.key === "Enter" && setSelected(log)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar name={log.actor_name || "Unknown"} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800">
                          {log.actor_name || "-"}
                        </p>
                        {log.actor_email && (
                          <p className="truncate text-xs text-gray-500">{log.actor_email}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={action.variant}>
                      {action.labelKey ? t(action.labelKey) : log.action.replace(/_/g, " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {moduleInfo.labelKey ? t(moduleInfo.labelKey) : log.module}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p
                      className="truncate text-sm text-gray-700"
                      title={ownDescription(log) ?? undefined}
                    >
                      {ownDescription(log) ?? ""}
                    </p>
                    {log.entity_id && (
                      <p className="mt-0.5 font-mono text-xs text-gray-400">
                        {t("auditLogs.table.entityRef", {
                          type: log.entity_type || "Unknown",
                          id: log.entity_id.slice(0, 8),
                        })}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-gray-500">
                      {log.ip_address || "-"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={severity.variant}>
                      {severity.labelKey ? t(severity.labelKey) : log.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-gray-500">
                      {fmt.dateTime(log.created_at)}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{t("auditLogs.detail.title")}</DialogTitle>
                <DialogDescription>
                  {getActionConfig(selected.action).labelKey
                    ? t(getActionConfig(selected.action).labelKey)
                    : selected.action}
                  {ownDescription(selected) ? ` · ${ownDescription(selected)}` : ""}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  [
                    t("auditLogs.detail.actor"),
                    `${selected.actor_name ?? "—"}${selected.actor_email ? ` · ${selected.actor_email}` : ""}`,
                  ],
                  [t("auditLogs.detail.role"), selected.actor_role ?? "—"],
                  [t("auditLogs.detail.time"), fmt.dateTime(selected.created_at)],
                  [
                    t("auditLogs.detail.result"),
                    selected.success === false
                      ? t("auditLogs.detail.failed")
                      : t("auditLogs.detail.success"),
                  ],
                  [
                    t("auditLogs.detail.entity"),
                    selected.entity_id
                      ? `${selected.entity_type ?? ""} · ${selected.entity_id}`
                      : "—",
                  ],
                  [t("auditLogs.detail.ip"), selected.ip_address ?? "—"],
                  [t("auditLogs.detail.request"), selected.request_id],
                  [t("auditLogs.detail.userAgent"), selected.user_agent ?? "—"],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="break-words text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {t("auditLogs.detail.payload")}
                </p>
                {selected.payload && Object.keys(selected.payload).length ? (
                  <pre className="mt-1 max-h-64 overflow-auto rounded-xl bg-slate-950 p-3 text-xs leading-5 text-slate-100">
                    {JSON.stringify(selected.payload, null, 2)}
                  </pre>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    {t("auditLogs.detail.noPayload")}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRequestId(selected.request_id);
                    setSelected(null);
                    setPage(1);
                  }}
                >
                  {t("auditLogs.detail.sameRequest")}
                </Button>
                <Button onClick={() => setSelected(null)}>
                  {t("auditLogs.detail.close")}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DataTablePage>
  );
}
