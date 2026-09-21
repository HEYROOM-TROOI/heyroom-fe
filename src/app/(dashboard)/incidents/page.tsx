"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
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
import { formatDateTime, formatDate } from "@/lib/utils";
import {
  INCIDENT_BASE_SYNC_STATUS_CONFIG,
  INCIDENT_PRIORITY_CONFIG,
  INCIDENT_STATUS_CONFIG,
} from "./_constants";
import type { IncidentList, IncidentTypeList, SelectOption } from "./_types";

export default function IncidentsPage() {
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
    const options: SelectOption[] = [{ value: "", label: "Tất cả loại sự cố" }];

    if (typesData?.data?.rows) {
      options.push(
        ...(typesData.data.rows as IncidentTypeList).map((type) => ({
          value: type.id,
          label: type.name,
        })),
      );
    }

    return options;
  }, [typesData]);

  const statusOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Tất cả trạng thái" },
      ...Object.entries(INCIDENT_STATUS_CONFIG).map(([value, { label }]) => ({
        value,
        label,
      })),
    ],
    [],
  );

  const priorityOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Tất cả mức độ" },
      ...Object.entries(INCIDENT_PRIORITY_CONFIG).map(([value, { label }]) => ({
        value,
        label,
      })),
    ],
    [],
  );

  const syncOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Tất cả đồng bộ" },
      ...Object.entries(INCIDENT_BASE_SYNC_STATUS_CONFIG).map(([value, { label }]) => ({
        value,
        label,
      })),
    ],
    [],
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
            `Đồng bộ hoàn tất: thành công, ${d.failed} lỗi,  không xác định, ${d.skipped} bỏ qua`,
          );
        } else {
          toast.success("Đồng bộ hoàn tất");
        }
        invalidate.resource("incidents");
      },
      onError: (error: unknown) => {
        const payload = error as { data?: { errors?: Array<{ messages?: { vi?: string } }> } };
        const msg = payload?.data?.errors?.[0]?.messages?.vi;
        toast.error(msg || "Đồng bộ thất bại. Vui lòng thử lại.");
      },
    },
  });

  const handleSyncToBase = () => {
    syncMutation.mutate();
  };

  const deleteIncidentMutation = useDeleteIncident({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa sự cố thành công");
        invalidate.removeDetail("incidents", vars.id);
        await invalidate.resource("incidents");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa sự cố");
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
        title="Sự cố"
        description="Quản lý và phân công xử lý sự cố từ cư dân"
        icon={<AlertCircle className="h-5 w-5" />}
        breadcrumbs={[{ label: "Trang chủ", href: "/dashboard" }, { label: "Sự cố" }]}
        summaryCards={[
          {
            label: "Tổng sự cố",
            value: summaryStats.total,
            icon: <ClipboardList className="h-5 w-5" />,
            accent: "primary",
          },
          {
            label: "Đang xử lý",
            value: summaryStats.active,
            icon: <Clock className="h-5 w-5" />,
            accent: "warning",
          },
          {
            label: "Hoàn thành",
            value: summaryStats.completed,
            icon: <CheckCircle2 className="h-5 w-5" />,
            accent: "success",
          },
          {
            label: "Quá hạn",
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
              {syncMutation.isPending ? "Đang đồng bộ..." : "Đồng bộ Base"}
            </Button>
            <Link href="/technician-board">
              <Button variant="outline" leftIcon={<Bell className="h-4 w-4" />}>
                Bảng kỹ thuật viên
              </Button>
            </Link>
            <Link href="/incidents/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Ghi nhận sự cố</Button>
            </Link>
          </div>
        }
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Tìm kiếm sự cố..."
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
                Đặt lại
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Xuất
            </Button>
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && incidents.length === 0}
        emptyTitle="Không tìm thấy sự cố"
        emptyDescription="Thay đổi bộ lọc hoặc tìm kiếm để xem kết quả."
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
                <TableHead>Sự cố</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Vị trí</TableHead>
                <TableHead>Người báo</TableHead>
                <TableHead>Kỹ thuật viên</TableHead>
                <TableHead>Mức độ</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Đồng bộ Base</TableHead>
                <TableHead>Hạn</TableHead>
                <TableHead>Thời gian</TableHead>
                <TableHead className="sticky right-0 z-10 bg-gray-50 text-right shadow-[-12px_0_8px_-4px_rgba(0,0,0,0.08)]">
                  Thao tác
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
                      <span className="text-sm text-gray-400 italic">Chưa giao</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        INCIDENT_PRIORITY_CONFIG[incident.priority]?.variant || "default"
                      }
                    >
                      {INCIDENT_PRIORITY_CONFIG[incident.priority]?.label || incident.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={INCIDENT_STATUS_CONFIG[incident.status]?.variant || "default"}
                    >
                      {INCIDENT_STATUS_CONFIG[incident.status]?.label || incident.status}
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
                        {INCIDENT_BASE_SYNC_STATUS_CONFIG[incident.base_sync_status]?.label ||
                          incident.base_sync_status}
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
                        {formatDate(incident.deadline)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-gray-500">
                      {formatDateTime(incident.created_at)}
                    </span>
                  </TableCell>
                  <TableCell className="sticky right-0 z-10 bg-white text-right shadow-[-12px_0_8px_-4px_rgba(0,0,0,0.08)] group-hover:bg-gray-50">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/incidents/${incident.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title="Xem chi tiết"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        title="Xóa"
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
        title="Xóa sự cố"
        description={`Bạn có chắc chắn muốn xóa sự cố "${deletingItem?.title}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteIncidentMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
