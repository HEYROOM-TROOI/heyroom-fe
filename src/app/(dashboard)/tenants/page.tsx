"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Users, FileSpreadsheet, FileDown } from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  LocationCascadeFilter,
  EMPTY_LOCATION_VALUE,
  type LocationCascadeValue,
} from "@/components/filters/location-cascade-filter";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { TenantsTable } from "./_components/TenantsTable";
import { ExcelImportDialog } from "./_components/ExcelImportDialog";
import {
  statusConfig,
  residenceRecordStatusConfig,
  statusOptions,
  residenceRecordStatusOptions,
} from "./_mockup";
import { useGetResidents, useDeleteResident } from "@/api/endpoints/residents";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { exportResidents } from "@/api/endpoints/residents";
import type { Tenant } from "./_types";

export default function TenantsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [recordStatusFilter, setRecordStatusFilter] = useState("");
  const [location, setLocation] = useState<LocationCascadeValue>(EMPTY_LOCATION_VALUE);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const handleLocationChange = useCallback((next: LocationCascadeValue) => {
    setLocation(next);
    setPage(1);
  }, []);

  const filters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];

    if (debouncedSearch) parts.push(`full_name|phone|id_card@=${debouncedSearch}`);
    if (statusFilter) parts.push(`status==${statusFilter}`);
    if (recordStatusFilter) parts.push(`residence_record.status==${recordStatusFilter}`);
    if (location.buildingId) parts.push(`building_id==${location.buildingId}`);
    if (location.apartmentId) parts.push(`apartment_id==${location.apartmentId}`);
    if (location.roomId) parts.push(`room_id==${location.roomId}`);
    if (location.bedId) parts.push(`bed_id==${location.bedId}`);

    return parts.join(",");
  }, [debouncedSearch, statusFilter, recordStatusFilter, location]);

  const { data, isLoading } = useGetResidents({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const deleteResidentMutation = useDeleteResident({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa cư dân thành công");
        invalidate.removeDetail("residents", vars.id);
        await invalidate.resource(["residents", "beds"]);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa cư dân");
      },
    },
  });

  const handleDelete = useCallback((id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingItem) return;
    try {
      await deleteResidentMutation.mutateAsync({ id: deletingItem.id });
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi xóa cư dân");
    } finally {
      setConfirmOpen(false);
      setDeletingItem(null);
    }
  }, [deletingItem, deleteResidentMutation]);

  const tenants: Tenant[] = useMemo(() => {
    if (!data?.data?.rows) return [];
    return data.data.rows.map((resident) => ({
      id: resident.id,
      fullName: resident.full_name,
      email: resident.email || "",
      phone: resident.phone || "",
      nationalId: resident.id_card || "",
      room: resident.residence?.room_name || resident.residence?.room_code || "-",
      building: resident.residence?.building_name || resident.residence?.building_code || "-",
      checkInDate: resident.residence?.move_in_at || resident.created_at,
      status: resident.status as "active" | "inactive",
      residenceRecordStatus: (resident.residence_record?.status ||
        "not_registered") as Tenant["residenceRecordStatus"],
    }));
  }, [data]);

  const totalPages = data?.data?.pageSize
    ? Math.ceil((data?.data?.count || 0) / data.data.pageSize)
    : 1;

  /** Called by ExcelImportDialog after a successful (or partial) import */
  const handleImportSuccess = useCallback(() => {
    void invalidate.resource("residents");
  }, [invalidate]);

  /** Export residents using current filter / sort state */
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const data = await exportResidents({
        filters,
        sortField: "created_at",
        sortOrder: "desc",
      });
      const blob = new Blob([data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cu_dan_${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Không thể xuất file. Vui lòng thử lại.");
    } finally {
      setIsExporting(false);
    }
  }, [filters]);

  return (
    <>
      <DataTablePage
        title="Cư dân / Người thuê"
        description="Quản lý cư dân và người thuê phòng"
        icon={<Users className="h-4 w-4" />}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              leftIcon={<FileDown className="h-4 w-4" />}
              onClick={handleExport}
              loading={isExporting}
              disabled={isExporting}
            >
              Xuất Excel
            </Button>
            <Button
              variant="secondary"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={() => setImportOpen(true)}
            >
              Import Excel
            </Button>
            <Link href="/tenants/create">
              <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm cư dân</Button>
            </Link>
          </div>
        }
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder="Tìm theo tên, CCCD, SĐT..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              leftElement={<Search className="h-4 w-4" />}
              className="w-72"
            />
            <Select
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            />
            <Select
              options={residenceRecordStatusOptions}
              value={recordStatusFilter}
              onChange={(e) => {
                setRecordStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            />
            <LocationCascadeFilter value={location} onChange={handleLocationChange} />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && tenants.length === 0}
        emptyTitle="Chưa có cư dân nào"
        emptyDescription="Nhấn 'Thêm cư dân' để bắt đầu quản lý cư dân."
      >
        <TenantsTable
          tenants={tenants}
          statusConfig={statusConfig}
          residenceRecordStatusConfig={residenceRecordStatusConfig}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          onDelete={handleDelete}
          isDeleting={deleteResidentMutation.isPending}
        />
      </DataTablePage>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa cư dân"
        description={`Bạn có chắc chắn muốn xóa cư dân "${deletingItem?.name}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteResidentMutation.isPending}
        onConfirm={handleConfirmDelete}
      />

      <ExcelImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onSuccess={handleImportSuccess}
      />
    </>
  );
}
