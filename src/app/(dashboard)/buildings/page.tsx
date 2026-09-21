"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Eye, Building2 } from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useGetBuildings, useDeleteBuilding } from "@/api/endpoints/buildings";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { makeFilterHandler } from "@/lib/hooks/use-filter";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function BuildingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const filters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];

    if (debouncedSearch) parts.push(`name|code|address@=${debouncedSearch}`);

    return parts.length > 0 ? parts.join("||") : undefined;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetBuildings({
    page,
    pageSize: 20,
    sortOrder: "desc",
    sortField: "created_at",
    filters,
  });

  const deleteBuildingMutation = useDeleteBuilding({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa tòa nhà thành công");
        invalidate.removeDetail("buildings", vars.id);
        await invalidate.resource("buildings");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa tòa nhà");
      },
    },
  });

  const handleDelete = useCallback((id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deletingItem) return;
    deleteBuildingMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  }, [deletingItem, deleteBuildingMutation]);

  const handleSearchChange = makeFilterHandler(setSearch, setPage);

  const buildings = data?.data?.rows || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  return (
    <>
      <DataTablePage
        title="Tòa nhà"
        description="Quản lý danh sách tòa nhà trong hệ thống"
        icon={<Building2 className="h-4 w-4" />}
        actions={
          <Link href="/buildings/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm tòa nhà</Button>
          </Link>
        }
        filters={
          <Input
            placeholder="Tìm kiếm theo tên, mã, địa chỉ..."
            value={search}
            onChange={handleSearchChange}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && buildings.length === 0}
        emptyTitle="Chưa có tòa nhà nào"
        emptyDescription="Nhấn 'Thêm tòa nhà' để bắt đầu quản lý tòa nhà."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên tòa nhà</TableHead>
              <TableHead>Mã</TableHead>
              <TableHead>Địa chỉ</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buildings.map((building) => (
              <TableRow key={building.id}>
                <TableCell className="font-medium">{building.name}</TableCell>
                <TableCell className="font-mono text-sm">{building.code}</TableCell>
                <TableCell className="text-muted-foreground">
                  {building.address || "-"}
                </TableCell>
                <TableCell>
                  <Badge variant={building.status === "active" ? "success" : "secondary"}>
                    {building.status === "active" ? "Hoạt động" : "Không hoạt động"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link href={`/buildings/${building.id}`}>
                      <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                        Xem
                      </Button>
                    </Link>
                    <Link href={`/buildings/${building.id}/edit`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Edit className="h-4 w-4" />}
                      >
                        Sửa
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      onClick={() => handleDelete(building.id, building.name)}
                    >
                      Xóa
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTablePage>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa tòa nhà"
        description={`Bạn có chắc chắn muốn xóa tòa nhà "${deletingItem?.name}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteBuildingMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
