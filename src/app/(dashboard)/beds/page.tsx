"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { BedDouble, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { useDeleteBed, useGetBeds } from "@/api/endpoints/bed";
import { useGetRooms } from "@/api/endpoints/room";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
export default function BedsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roomId, setRoomId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 350);
  const invalidate = useInvalidate();
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 100,
    sortField: "name",
    sortOrder: "asc",
  });
  const filters = useMemo(
    () => (debouncedSearch ? `name|code@=${debouncedSearch}` : undefined),
    [debouncedSearch],
  );
  const { data, isLoading, isError } = useGetBeds({
    page,
    pageSize: 20,
    room_id: roomId || undefined,
    filters,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const mutation = useDeleteBed({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa giường thành công");
        await invalidate.resource("beds");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể xóa giường"),
    },
  });
  const beds = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <DataTablePage
        title="Giường"
        description="Dữ liệu vật lý/legacy để tương thích hồ sơ cũ. HeyRoom không cho thuê, đăng tin, đặt chỗ, tính occupancy hoặc tính tiền theo giường."
        icon={<BedDouble className="h-4 w-4" />}
        actions={
          <Link href="/beds/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm giường</Button>
          </Link>
        }
        filters={
          <div className="flex flex-wrap gap-3">
            <Input
              className="w-64"
              placeholder="Tìm theo tên hoặc mã..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <Select
              options={[
                { value: "", label: "Tất cả phòng" },
                ...(roomsData?.data?.rows ?? []).map((item) => ({
                  value: item.id,
                  label: `${item.name} (${item.code})`,
                })),
              ]}
              value={roomId}
              onValueChangeSync={(value) => {
                setRoomId(value);
                setPage(1);
              }}
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && beds.length === 0}
        emptyTitle="Chưa có giường"
        emptyDescription="Giường không phải đơn vị thuê của HeyRoom. Chỉ truy cập trang này khi cần đối soát dữ liệu vật lý cũ."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">Không tải được danh sách giường.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Phòng</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {beds.map((bed) => (
                <TableRow key={bed.id}>
                  <TableCell className="font-medium">{bed.name}</TableCell>
                  <TableCell className="font-mono text-sm">{bed.code}</TableCell>
                  <TableCell className="font-mono text-xs">{bed.room_id}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        bed.status === "AVAILABLE"
                          ? "success"
                          : bed.status === "OCCUPIED"
                            ? "default"
                            : "secondary"
                      }
                    >
                      {bed.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/beds/${bed.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-4 w-4" />}
                        >
                          Xem
                        </Button>
                      </Link>
                      <Link href={`/beds/${bed.id}/edit`}>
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
                          setDeleting({ id: bed.id, name: bed.name });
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
        title="Xóa giường"
        description={`Bạn có chắc muốn xóa giường "${deleting?.name ?? ""}"?`}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
