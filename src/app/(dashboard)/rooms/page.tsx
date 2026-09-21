"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Eye, DoorOpen } from "lucide-react";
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
import { useGetRooms, useDeleteRoom } from "@/api/endpoints/rooms";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function RoomsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [buildingFilter, setBuildingFilter] = useState("");
  const [apartmentFilter, setApartmentFilter] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });
  const { data: apartmentsData } = useGetApartments({
    page: 1,
    pageSize: 100,
    filters: buildingFilter
      ? `deleted_at==null,building_id==${buildingFilter}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const filters = useMemo(() => {
    const conditions = ["deleted_at==null"];
    if (debouncedSearch) {
      conditions.push(`name|code@=${debouncedSearch}`);
    }
    return conditions.length > 0 ? conditions.join("&&") : undefined;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetRooms({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const deleteRoomMutation = useDeleteRoom({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa phòng thành công");
        invalidate.removeDetail("rooms", vars.id);
        await invalidate.resource("rooms");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa phòng");
      },
    },
  });

  const handleDelete = (id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteRoomMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  };

  const rooms = data?.data?.rows || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;
  void buildingFilter;
  void setBuildingFilter;
  void apartmentFilter;
  void setApartmentFilter;
  void buildingsData;
  void apartmentsData;

  return (
    <>
      <DataTablePage
        title="Phòng"
        description="Quản lý danh sách phòng"
        icon={<DoorOpen className="h-4 w-4" />}
        actions={
          <Link href="/rooms/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm phòng</Button>
          </Link>
        }
        filters={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              placeholder="Tìm kiếm theo tên, mã..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && rooms.length === 0}
        emptyTitle="Chưa có phòng nào"
        emptyDescription="Nhấn 'Thêm phòng' để bắt đầu quản lý phòng."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên phòng</TableHead>
              <TableHead>Mã</TableHead>
              <TableHead>Tầng</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map((room) => (
              <TableRow key={room.id}>
                <TableCell className="font-medium">{room.name}</TableCell>
                <TableCell className="font-mono text-sm">{room.code}</TableCell>
                <TableCell>{room.floor || "-"}</TableCell>
                <TableCell>
                  <Badge variant={room.status === "active" ? "success" : "secondary"}>
                    {room.status === "active" ? "Hoạt động" : "Không hoạt động"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link href={`/rooms/${room.id}`}>
                      <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                        Xem
                      </Button>
                    </Link>
                    <Link href={`/rooms/${room.id}/edit`}>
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
                      onClick={() => handleDelete(room.id, room.name)}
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
        title="Xóa phòng"
        description={`Bạn có chắc chắn muốn xóa phòng "${deletingItem?.name}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteRoomMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
