"use client";

import Link from "next/link";
import { Plus, Search, Users, Eye, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  useDeleteResidentDomain,
  useResidents,
  type ResidentStatus,
} from "@/lib/api/resident-domain";
import { toast } from "@/lib/utils/toast";

const statuses = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Đang ở" },
  { value: "INACTIVE", label: "Không hoạt động" },
  { value: "PENDING_INVITE", label: "Chờ mời" },
  { value: "MOVED_OUT", label: "Đã chuyển đi" },
  { value: "ARCHIVED", label: "Lưu trữ" },
];

const statusLabels: Record<
  ResidentStatus,
  { label: string; variant: "success" | "warning" | "danger" | "info" | "default" }
> = {
  ACTIVE: { label: "Đang ở", variant: "success" },
  INACTIVE: { label: "Không hoạt động", variant: "default" },
  PENDING_INVITE: { label: "Chờ mời", variant: "warning" },
  MOVED_OUT: { label: "Đã chuyển đi", variant: "info" },
  ARCHIVED: { label: "Lưu trữ", variant: "danger" },
};

function mask(value: string | null): string {
  if (!value) return "—";
  if (value.length <= 4) return "••••";
  return `${value.slice(0, 2)}••••${value.slice(-2)}`;
}

export default function TenantsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = useDebounce(search, 350);
  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 50,
      ...(query ? { search: query } : {}),
      ...(status ? { status: status as ResidentStatus } : {}),
    }),
    [query, status],
  );
  const residents = useResidents(params);
  const deleteResident = useDeleteResidentDomain();
  const rows = residents.data?.data?.rows ?? [];

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Xóa hồ sơ ${name}?`)) return;
    try {
      await deleteResident.mutateAsync(id);
      toast.success("Đã xóa hồ sơ cư dân");
    } catch (error) {
      toast.apiError(error, "Không thể xóa hồ sơ cư dân");
    }
  }

  return (
    <DataTablePage
      title="Cư dân / Người thuê"
      description="Quản lý hồ sơ cư dân, quyền truy cập và lịch sử lưu trú"
      icon={<Users className="h-4 w-4" />}
      actions={
        <Link href="/tenants/create">
          <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm cư dân</Button>
        </Link>
      }
      filters={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="w-full sm:w-80"
            placeholder="Tìm theo tên, email, số điện thoại..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leftElement={<Search className="h-4 w-4" />}
          />
          <Select
            className="w-full sm:w-52"
            options={statuses}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
      }
      isLoading={residents.isLoading}
      isEmpty={!residents.isLoading && rows.length === 0}
      emptyTitle="Chưa có hồ sơ cư dân"
      emptyDescription="Tạo hồ sơ đầu tiên để bắt đầu quản lý lưu trú."
    >
      {residents.isError ? (
        <div className="text-error-700 p-6 text-sm">
          Không thể tải dữ liệu cư dân. Vui lòng thử lại.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Họ tên</TableHead>
              <TableHead>Liên hệ</TableHead>
              <TableHead>Định danh</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Lưu trú</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((resident) => {
              const state = statusLabels[resident.status];
              const activeStay = resident.stays?.find(
                (stay) => stay.derived_status === "ACTIVE",
              );
              return (
                <TableRow key={resident.id}>
                  <TableCell>
                    <Link
                      href={`/tenants/${resident.id}`}
                      className="text-brand-600 font-semibold hover:underline"
                    >
                      {resident.full_name}
                    </Link>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {resident.id.slice(0, 8)}…
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{mask(resident.email)}</div>
                    <div className="text-xs text-gray-500">{mask(resident.phone)}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {mask(resident.id_number)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={state.variant}>{state.label}</Badge>
                  </TableCell>
                  <TableCell>
                    {activeStay ? (
                      <Badge variant="info">Đang có phòng</Badge>
                    ) : (
                      <span className="text-gray-500">Chưa gán phòng</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Link href={`/tenants/${resident.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Xem ${resident.full_name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Xóa ${resident.full_name}`}
                        onClick={() => void handleDelete(resident.id, resident.full_name)}
                        disabled={deleteResident.isPending}
                      >
                        <Trash2 className="text-error-600 h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </DataTablePage>
  );
}
