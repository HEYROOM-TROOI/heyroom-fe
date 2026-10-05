"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { DoorOpen, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { useDeleteRoom, useGetRooms } from "@/api/endpoints/room";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetBuildings } from "@/api/endpoints/building";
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
export default function RoomsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [buildingId, setBuildingId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 350);
  const invalidate = useInvalidate();
  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    status: "ACTIVE",
  });
  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    property_id: propertyId || undefined,
    sortField: "name",
    sortOrder: "asc",
  });
  const filters = useMemo(
    () => (debouncedSearch ? `name|code@=${debouncedSearch}` : undefined),
    [debouncedSearch],
  );
  const { data, isLoading, isError } = useGetRooms({
    page,
    pageSize: 20,
    property_id: propertyId || undefined,
    building_id: buildingId || undefined,
    filters,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const mutation = useDeleteRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa phòng thành công");
        await invalidate.resource("rooms");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể xóa phòng"),
    },
  });
  const rooms = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <DataTablePage
        title="Phòng"
        description="Mỗi phòng là một đơn vị đăng tin, yêu cầu thuê, hợp đồng và occupancy. Sức chứa là số người tối đa; nhiều người cùng thuê vẫn chỉ tính một phòng."
        icon={<DoorOpen className="h-4 w-4" />}
        actions={
          <Link href="/rooms/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm phòng</Button>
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
                { value: "", label: "Tất cả tài sản" },
                ...(propertiesData?.data?.rows ?? []).map((item) => ({
                  value: item.id,
                  label: item.name,
                })),
              ]}
              value={propertyId}
              onValueChangeSync={(value) => {
                setPropertyId(value);
                setBuildingId("");
                setPage(1);
              }}
            />
            <Select
              options={[
                { value: "", label: "Tất cả tòa nhà" },
                ...(buildingsData?.data?.rows ?? []).map((item) => ({
                  value: item.id,
                  label: item.name,
                })),
              ]}
              value={buildingId}
              onValueChangeSync={(value) => {
                setBuildingId(value);
                setPage(1);
              }}
              disabled={!propertyId}
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && rooms.length === 0}
        emptyTitle="Chưa có phòng"
        emptyDescription="Tạo phòng trực tiếp trong tài sản hoặc gắn với tòa nhà."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">Không tải được danh sách phòng.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Sức chứa</TableHead>
                <TableHead>Lấp đầy</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rooms.map((room) => (
                <TableRow key={room.id}>
                  <TableCell className="font-medium">{room.name}</TableCell>
                  <TableCell className="font-mono text-sm">{room.code}</TableCell>
                  <TableCell>{room.capacity}</TableCell>
                  <TableCell>
                    {room.occupancy ? `${room.occupancy.occupied_beds}/${room.capacity}` : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        room.status === "OCCUPIED"
                          ? "default"
                          : room.status === "MAINTENANCE"
                            ? "secondary"
                            : "success"
                      }
                    >
                      {room.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/rooms/${room.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-4 w-4" />}
                        >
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
                        onClick={() => {
                          setDeleting({ id: room.id, name: room.name });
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
        title="Xóa phòng"
        description={`Bạn có chắc muốn xóa phòng "${deleting?.name ?? ""}"?`}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
