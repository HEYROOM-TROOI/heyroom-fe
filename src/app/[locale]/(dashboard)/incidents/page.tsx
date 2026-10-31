"use client";

import { useState, useMemo, useCallback } from "react";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Plus,
  Search,
  Eye,
  Bell,
  AlertCircle,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Download,
  Trash2,
  // MoreVertical,
  RefreshCw,
} from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useGetIncidents,
  useSyncIncidentsFromBase,
  useDeleteIncident,
} from "@/api/endpoints/incidents";
import { useGetIncidentTypes } from "@/api/endpoints/incident-types";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useInvalidate } from "@/lib/query/invalidate";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  INCIDENT_BASE_SYNC_STATUS_CONFIG,
  INCIDENT_PRIORITY_CONFIG,
  INCIDENT_STATUS_CONFIG,
} from "./_constants";
import type { IncidentList, IncidentTypeList, SelectOption } from "./_types";

export default function IncidentsPage() {
  const t = useTranslations("operations");
  const locale = useLocale() as "vi" | "en";
  const fmt = useFormat();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [syncFilter, setSyncFilter] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; title: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);

  const filters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];

    if (debouncedSearch) parts.push(`title|room_name|reporter_name@=${debouncedSearch}`);
    if (statusFilter) parts.push(`status==${statusFilter}`);
    if (priorityFilter) parts.push(`priority==${priorityFilter}`);
    if (typeFilter) parts.push(`type_id==${typeFilter}`);
    if (syncFilter) parts.push(`base_sync_status==${syncFilter}`);

    return parts.length > 0 ? parts.join(",") : undefined;
  }, [debouncedSearch, statusFilter, priorityFilter, typeFilter, syncFilter]);

  const { data, isLoading } = useGetIncidents(
    {
      page,
      pageSize: 20,
      sortField: "created_at",
      sortOrder: "desc",
      filters,
    },
    {
      query: {
        staleTime: 5 * 60 * 1000,
      },
    },
  );

  const { data: typesData } = useGetIncidentTypes(
    { page: 1, pageSize: 100, filters: "deleted_at==null" },
    {
      query: {
        staleTime: 10 * 60 * 1000,
      },
    },
  );

  const incidents = (data?.data?.rows as IncidentList) || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  // Compute summary stats from current data
  const summaryStats = useMemo(() => {
    const activeStatuses = ["new", "assigned", "in_progress", "pending_material"];
    const active = incidents.filter((i) => activeStatuses.includes(i.status)).length;
    const completed = incidents.filter((i) => i.status === "completed").length;
    const overdue = incidents.filter(
      (i) => i.deadline && new Date(i.deadline) < new Date() && i.status !== "completed",
    ).length;

    return { total, active, completed, overdue };
  }, [incidents, total]);

  const typeOptions = useMemo<SelectOption[]>(() => {
    const options: SelectOption[] = [{ value: "", label: t("incidents.list.allTypes") }];

    if (typesData?.data?.rows) {
      options.push(
        ...(typesData.data.rows as IncidentTypeList).map((type) => ({
          value: type.id,
          label: type.name,
        })),
      );
    }

    return options;
  }, [typesData, t]);

  const statusOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: t("incidents.list.allStatuses") },
      ...Object.entries(INCIDENT_STATUS_CONFIG).map(([value, { labelKey }]) => ({
        value,
        label: t(labelKey),
      })),
    ],
    [t],
  );

  const priorityOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: t("incidents.list.allPriorities") },
      ...Object.entries(INCIDENT_PRIORITY_CONFIG).map(([value, { labelKey }]) => ({
        value,
        label: t(labelKey),
      })),
    ],
    [t],
  );

  const syncOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: t("incidents.list.allSync") },
      ...Object.entries(INCIDENT_BASE_SYNC_STATUS_CONFIG).map(([value, { labelKey }]) => ({
        value,
        label: t(labelKey),
      })),
    ],
    [t],
  );

  const handleReset = () => {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
    setTypeFilter("");
    setSyncFilter("");
    setPage(1);
  };

  const hasActiveFilters =
    search || statusFilter || priorityFilter || typeFilter || syncFilter;

  const invalidate = useInvalidate();

  const syncMutation = useSyncIncidentsFromBase({
    mutation: {
      onSuccess: (res) => {
        const d = res.data;
        if (d) {
          toast.success(
            t("incidents.list.syncCompleteDetail", {
              failed: d.failed,
              skipped: d.skipped,
            }),
          );
        } else {
          toast.success(t("incidents.list.syncComplete"));
        }
        invalidate.resource("incidents");
      },
      onError: (error: unknown) => {
        const payload = error as {
          data?: { errors?: Array<{ messages?: { vi?: string; en?: string } }> };
        };
        const messages = payload?.data?.errors?.[0]?.messages;
        // Bilingual API contract: page locale first, then the other language.
        const msg = messages?.[locale] ?? messages?.vi ?? messages?.en;
        toast.error(msg || t("incidents.list.syncFailed"));
      },
    },
  });

  const handleSyncToBase = () => {
    syncMutation.mutate();
  };

  const deleteIncidentMutation = useDeleteIncident({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(t("incidents.list.deleteSuccess"));
        invalidate.removeDetail("incidents", vars.id);
        await invalidate.resource("incidents");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("incidents.list.deleteError"));
      },
    },
  });

  const handleDelete = useCallback((id: string, title: string) => {
    setDeletingItem({ id, title });
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deletingItem) return;
    deleteIncidentMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  }, [deletingItem, deleteIncidentMutation]);

  return (
    <>
      <DataTablePage
        title={t("incidents.list.title")}
        description={t("incidents.list.description")}
        icon={<AlertCircle className="h-5 w-5" />}
        breadcrumbs={[
          { label: t("incidents.list.breadcrumbHome"), href: "/dashboard" },
          { label: t("incidents.list.title") },
        ]}
        summaryCards={[
          {
            label: t("incidents.list.statTotal"),
            value: summaryStats.total,
            icon: <ClipboardList className="h-5 w-5" />,
            accent: "primary",
          },
          {
            label: t("incidents.list.statActive"),
            value: summaryStats.active,
            icon: <Clock className="h-5 w-5" />,
            accent: "warning",
          },
          {
            label: t("incidents.list.statCompleted"),
            value: summaryStats.completed,
            icon: <CheckCircle2 className="h-5 w-5" />,
            accent: "success",
          },
          {
            label: t("incidents.list.statOverdue"),
            value: summaryStats.overdue,
            icon: <XCircle className="h-5 w-5" />,
            accent: "danger",
          },
        ]}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              leftIcon={
                <RefreshCw
                  className={syncMutation.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"}
                />
              }
              onClick={handleSyncToBase}
              disabled={syncMutation.isPending}
            >
              {syncMutation.isPending
                ? t("incidents.list.syncing")
                : t("incidents.list.syncBase")}
            </Button>
            <Link href="/technician-board">
              <Button variant="outline" leftIcon={<Bell className="h-4 w-4" />}>
                {t("incidents.list.boardButton")}
              </Button>
            </Link>
            <Link href="/incidents/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>
                {t("incidents.list.createButton")}
              </Button>
            </Link>
          </div>
        }
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder={t("incidents.list.searchPlaceholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-40"
            />
            <Select
              options={priorityOptions}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-40"
            />
            <Select
              options={typeOptions}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-48"
            />
            <Select
              options={syncOptions}
              value={syncFilter}
              onChange={(e) => setSyncFilter(e.target.value)}
              className="w-44"
            />
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={handleReset}
              >
                {t("incidents.list.reset")}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              {t("incidents.list.export")}
            </Button>
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && incidents.length === 0}
        emptyTitle={t("incidents.list.emptyTitle")}
        emptyDescription={t("incidents.list.emptyDescription")}
        emptyIcon={<AlertCircle className="h-7 w-7 text-gray-400" />}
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
                <TableHead>{t("incidents.list.colIncident")}</TableHead>
                <TableHead>{t("incidents.list.colType")}</TableHead>
                <TableHead>{t("incidents.list.colLocation")}</TableHead>
                <TableHead>{t("incidents.list.colReporter")}</TableHead>
                <TableHead>{t("incidents.list.colTechnician")}</TableHead>
                <TableHead>{t("incidents.list.colPriority")}</TableHead>
                <TableHead>{t("incidents.list.colStatus")}</TableHead>
                <TableHead>{t("incidents.list.colSync")}</TableHead>
                <TableHead>{t("incidents.list.colDeadline")}</TableHead>
                <TableHead>{t("incidents.list.colTime")}</TableHead>
                <TableHead className="sticky right-0 z-10 bg-gray-50 text-right shadow-[-12px_0_8px_-4px_rgba(0,0,0,0.08)]">
                  {t("incidents.list.colActions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.map((incident) => (
                <TableRow key={incident.id} className="group">
                  <TableCell>
                    <div>
                      <p className="max-w-48 truncate font-medium text-gray-800">
                        {incident.title}
                      </p>
                      {incident.code && (
                        <p className="mt-0.5 font-mono text-xs text-gray-500">
                          {incident.code}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">{incident.type_name || "-"}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-800">{incident.room_name || "-"}</p>
                      <p className="text-xs text-gray-500">
                        {[incident.apartment_name, incident.building_name]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar name={incident.reporter_name || ""} size="sm" />
                      <span className="text-sm text-gray-800">
                        {incident.reporter_name || "-"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {incident.technician_id ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={incident.technician_name || ""} size="sm" />
                        <span className="text-sm text-gray-800">
                          {incident.technician_name || "-"}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 italic">
                        {t("incidents.list.unassigned")}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        INCIDENT_PRIORITY_CONFIG[incident.priority]?.variant || "default"
                      }
                    >
                      {INCIDENT_PRIORITY_CONFIG[incident.priority]
                        ? t(INCIDENT_PRIORITY_CONFIG[incident.priority].labelKey)
                        : incident.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={INCIDENT_STATUS_CONFIG[incident.status]?.variant || "default"}
                    >
                      {INCIDENT_STATUS_CONFIG[incident.status]
                        ? t(INCIDENT_STATUS_CONFIG[incident.status].labelKey)
                        : incident.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge
                        variant={
                          INCIDENT_BASE_SYNC_STATUS_CONFIG[incident.base_sync_status]
                            ?.variant || "default"
                        }
                      >
                        {INCIDENT_BASE_SYNC_STATUS_CONFIG[incident.base_sync_status]
                          ? t(
                              INCIDENT_BASE_SYNC_STATUS_CONFIG[incident.base_sync_status]
                                .labelKey,
                            )
                          : incident.base_sync_status}
                      </Badge>
                      {incident.base_job_id && (
                        <span className="font-mono text-xs text-gray-400">
                          #{incident.base_job_id}
                        </span>
                      )}
                      {incident.base_last_error && (
                        <span
                          className="max-w-32 truncate text-xs text-red-500"
                          title={incident.base_last_error}
                        >
                          {incident.base_last_error}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {incident.deadline ? (
                      <span className="text-sm text-gray-500">
                        {fmt.date(incident.deadline)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-gray-500">
                      {fmt.dateTime(incident.created_at)}
                    </span>
                  </TableCell>
                  <TableCell className="sticky right-0 z-10 bg-white text-right shadow-[-12px_0_8px_-4px_rgba(0,0,0,0.08)] group-hover:bg-gray-50">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/incidents/${incident.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title={t("incidents.list.viewDetail")}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        title={t("incidents.list.deleteAction")}
                        onClick={() => handleDelete(incident.id, incident.title)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DataTablePage>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title={t("incidents.list.deleteTitle")}
        description={t("incidents.list.deleteDescription", {
          title: deletingItem?.title ?? "",
        })}
        isLoading={deleteIncidentMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
