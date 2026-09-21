"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  RotateCcw,
  Shield,
  ClipboardList,
  Activity,
  AlertTriangle,
  Info,
} from "lucide-react";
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
import { formatDateTime } from "@/lib/utils";
import {
  ACTION_OPTIONS,
  SEVERITY_OPTIONS,
  MODULE_OPTIONS,
  getActionConfig,
  getModuleConfig,
  getSeverityConfig,
} from "./_constants";
import type { AuditLogItem, SelectOption } from "./_types";

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const filters = useMemo(() => {
    const parts: string[] = [];

    if (debouncedSearch) {
      parts.push(`description@=${debouncedSearch}`);
    }
    if (moduleFilter) parts.push(`module==${moduleFilter}`);
    if (actionFilter) parts.push(`action==${actionFilter}`);
    if (severityFilter) parts.push(`severity==${severityFilter}`);
    if (dateFrom) parts.push(`created_at>=${dateFrom}T00:00:00Z`);
    if (dateTo) parts.push(`created_at<=${dateTo}T23:59:59Z`);

    return parts.length > 0 ? parts.join(",") : undefined;
  }, [debouncedSearch, moduleFilter, actionFilter, severityFilter, dateFrom, dateTo]);

  const { data, isLoading } = useGetAuditLogs(
    {
      page,
      pageSize: 20,
      sortField: "created_at",
      sortOrder: "desc",
      filters,
    },
    {
      query: {
        staleTime: 2 * 60 * 1000, // 2 minutes
      },
    },
  );

  const logs = useMemo(() => (data?.data?.rows as AuditLogItem[]) || [], [data?.data?.rows]);
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  // Compute summary stats from current data
  const summaryStats = useMemo(() => {
    const critical = logs.filter((l) => l.severity === "CRITICAL").length;
    const high = logs.filter((l) => l.severity === "HIGH").length;
    const medium = logs.filter((l) => l.severity === "MEDIUM").length;
    const low = logs.filter((l) => l.severity === "LOW").length;
    return { total, critical, high, medium, low };
  }, [logs, total]);

  const hasActiveFilters =
    search || moduleFilter || actionFilter || severityFilter || dateFrom || dateTo;

  const handleReset = () => {
    setSearch("");
    setModuleFilter("");
    setActionFilter("");
    setSeverityFilter("");
    setDateFrom("");
    setDateTo("");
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
      title="Nhật ký hệ thống"
      description="Theo dõi toàn bộ hoạt động và thao tác trên hệ thống"
      icon={<Shield className="h-5 w-5" />}
      breadcrumbs={[{ label: "Trang chủ", href: "/dashboard" }, { label: "Nhật ký hệ thống" }]}
      summaryCards={[
        {
          label: "Tổng logs",
          value: summaryStats.total,
          icon: <ClipboardList className="h-5 w-5" />,
          accent: "primary",
        },
        {
          label: "Nghiêm trọng",
          value: summaryStats.critical,
          icon: <AlertTriangle className="h-5 w-5" />,
          accent: "danger",
        },
        {
          label: "Cao",
          value: summaryStats.high,
          icon: <Activity className="h-5 w-5" />,
          accent: "warning",
        },
        {
          label: "Bình thường",
          value: summaryStats.medium + summaryStats.low,
          icon: <Info className="h-5 w-5" />,
          accent: "neutral",
        },
      ]}
      actions={
        <Button
          variant="outline"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={handleExport}
        >
          Xuất CSV
        </Button>
      }
      filters={
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Tìm kiếm mô tả, người thực hiện..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            options={MODULE_OPTIONS}
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="w-40"
          />
          <Select
            options={ACTION_OPTIONS}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-40"
          />
          <Select
            options={SEVERITY_OPTIONS}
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
              Đặt lại
            </Button>
          )}
        </div>
      }
      isLoading={isLoading}
      isEmpty={!isLoading && logs.length === 0}
      emptyTitle="Không tìm thấy nhật ký"
      emptyDescription="Thay đổi bộ lọc hoặc tìm kiếm để xem kết quả."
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
              <TableHead>Người thực hiện</TableHead>
              <TableHead>Hành động</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Mức độ</TableHead>
              <TableHead>Thời gian</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => {
              const action = getActionConfig(log.action);
              const moduleInfo = getModuleConfig(log.module);
              const severity = getSeverityConfig(log.severity);

              return (
                <TableRow key={log.id}>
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
                    <Badge variant={action.variant}>{action.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {moduleInfo.label}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p
                      className="truncate text-sm text-gray-700"
                      title={log.description || undefined}
                    >
                      {log.description || "-"}
                    </p>
                    {log.entity_id && (
                      <p className="mt-0.5 font-mono text-xs text-gray-400">
                        Entity: {log.entity_type || "Unknown"}#{log.entity_id.slice(0, 8)}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-gray-500">
                      {log.ip_address || "-"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={severity.variant}>{severity.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-gray-500">
                      {formatDateTime(log.created_at)}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </DataTablePage>
  );
}
