"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { useDeleteBuilding, useGetBuildings } from "@/api/endpoints/building";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";

export default function BuildingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 350);
  const invalidate = useInvalidate();
  const filters = useMemo(
    () => (debouncedSearch ? `name|code@=${debouncedSearch}` : undefined),
    [debouncedSearch],
  );
  const { data, isLoading, isError } = useGetBuildings({
    page,
    pageSize: 20,
    filters,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const mutation = useDeleteBuilding({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa tòa nhà thành công");
        await invalidate.resource("buildings");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể xóa tòa nhà"),
    },
  });
  const buildings = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <DataTablePage
        title="Tòa nhà"
        description="Tòa nhà là nhóm vật lý tùy chọn bên trong cơ sở, phù hợp khi có nhiều block/tầng. Dãy phòng trệt không cần tạo tòa nhà giả."
        icon={<Building2 className="h-4 w-4" />}
        actions={
          <Link href="/buildings/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm tòa nhà</Button>
          </Link>
        }
        filters={
          <Input
            className="w-72"
            placeholder="Tìm theo tên hoặc mã..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && buildings.length === 0}
        emptyTitle="Chưa có tòa nhà"
        emptyDescription="Tạo tòa nhà bên trong một tài sản đã có."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">Không tải được danh sách tòa nhà.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Tài sản</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {buildings.map((building) => (
                <TableRow key={building.id}>
                  <TableCell className="font-medium">{building.name}</TableCell>
                  <TableCell className="font-mono text-sm">{building.code}</TableCell>
                  <TableCell className="font-mono text-xs">{building.property_id}</TableCell>
                  <TableCell>
                    <Badge variant={building.status === "ACTIVE" ? "success" : "secondary"}>
                      {building.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/buildings/${building.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-4 w-4" />}
                        >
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
                        onClick={() => {
                          setDeleting({ id: building.id, name: building.name });
                          setConfirmOpen(true);
                        }}
                      >
                        Xóa
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataTablePage>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa tòa nhà"
        description={`Bạn có chắc muốn xóa tòa nhà "${deleting?.name ?? ""}"?`}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
