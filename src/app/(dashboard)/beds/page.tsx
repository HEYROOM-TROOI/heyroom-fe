"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Eye, BedDouble } from "lucide-react";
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
import { useGetBeds, useDeleteBed } from "@/api/endpoints/beds";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetRooms } from "@/api/endpoints/rooms";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function BedsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [buildingFilter, setBuildingFilter] = useState("");
  const [apartmentFilter, setApartmentFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 20,
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });
  const { data: apartmentsData } = useGetApartments({
    page: 1,
    pageSize: 20,
    filters: buildingFilter
      ? `deleted_at==null,building_id==${buildingFilter}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });
  const { data: roomsData } = useGetRooms({
    page: 1,
    pageSize: 20,
    filters: apartmentFilter
      ? `deleted_at==null,apartment_id==${apartmentFilter}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const filters = useMemo(() => {
    const conditions = ["deleted_at==null"];
    if (debouncedSearch) {
      conditions.push(`name|code@=${debouncedSearch}`);
    }
    // if (roomFilter) {
    //   conditions.push(`room_id==${roomFilter}`);
    // }
    return conditions.length > 0 ? conditions.join("&&") : undefined;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetBeds({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const deleteBedMutation = useDeleteBed({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa giường thành công");
        invalidate.removeDetail("beds", vars.id);
        await invalidate.resource("beds");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa giường");
      },
    },
  });

  const handleDelete = (id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteBedMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  };

  const beds = data?.data?.rows || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  const buildingOptions = [
    { value: "", label: "Tất cả tòa nhà" },
    ...(buildingsData?.data?.rows || []).map((building) => ({
      value: building.id,
      label: `${building.name} (${building.code})`,
    })),
  ];

  const apartmentOptions = [
    { value: "", label: buildingFilter ? "Tất cả căn hộ" : "Chọn tòa nhà trước" },
    ...(apartmentsData?.data?.rows || []).map((apartment) => ({
      value: apartment.id,
      label: `${apartment.name} (${apartment.code})`,
    })),
  ];

  const roomOptions = [
    { value: "", label: apartmentFilter ? "Tất cả phòng" : "Chọn căn hộ trước" },
    ...(roomsData?.data?.rows || []).map((room) => ({
      value: room.id,
      label: `${room.name} (${room.code})`,
    })),
  ];
  void setBuildingFilter;
  void setApartmentFilter;
  void roomFilter;
  void setRoomFilter;
  void buildingOptions;
  void apartmentOptions;
  void roomOptions;

  return (
    <>
      <DataTablePage
        title="Giường"
        description="Quản lý danh sách giường trong từng phòng"
        icon={<BedDouble className="h-4 w-4" />}
        actions={
          <Link href="/beds/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm giường</Button>
          </Link>
        }
        filters={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Tìm kiếm theo tên, mã..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && beds.length === 0}
        emptyTitle="Chưa có giường nào"
        emptyDescription="Nhấn 'Thêm giường' để bắt đầu quản lý giường."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên giường</TableHead>
              <TableHead>Mã</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {beds.map((bed) => (
              <TableRow key={bed.id}>
                <TableCell className="font-medium">{bed.name}</TableCell>
                <TableCell className="font-mono text-sm">{bed.code}</TableCell>
                <TableCell>
                  <Badge variant={bed.status === "active" ? "success" : "secondary"}>
                    {bed.status === "active" ? "Hoạt động" : "Không hoạt động"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link href={`/beds/${bed.id}`}>
                      <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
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
                      onClick={() => handleDelete(bed.id, bed.name)}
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
        title="Xóa giường"
        description={`Bạn có chắc chắn muốn xóa giường "${deletingItem?.name}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteBedMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
