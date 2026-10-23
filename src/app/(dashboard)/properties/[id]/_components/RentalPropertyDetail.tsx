"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Building2,
  DoorOpen,
  Edit,
  Home,
  MapPin,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";
import { useGetBuildings } from "@/api/endpoints/building";
import { useDeleteProperty, useGetPropertyById } from "@/api/endpoints/property";
import { useDeleteRoom, useGetRooms } from "@/api/endpoints/room";
import type { BuildingResponseData, PropertyType, RoomResponseData } from "@/api/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Spinner } from "@/components/ui";
import { useInvalidate } from "@/lib/query";
import { invalidateRentalPropertyData } from "@/lib/api/property-trash";
import {
  propertyTypeLabel,
  rentalExperienceFor,
  rentalExperienceLabel,
} from "@/lib/rental-property";
import { toast } from "@/lib/utils/toast";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});
const decimalNumber = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });

const propertyStatus: Record<string, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm dừng",
  ARCHIVED: "Lưu trữ",
};

const roomStatus: Record<string, string> = {
  VACANT: "Còn trống",
  RESERVED: "Đã giữ",
  OCCUPIED: "Đang thuê",
  MAINTENANCE: "Bảo trì",
};

function compareRooms(left: RoomResponseData, right: RoomResponseData) {
  return `${left.name} ${left.code}`.localeCompare(`${right.name} ${right.code}`, "vi", {
    numeric: true,
    sensitivity: "base",
  });
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between pt-5">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
        <div className="rounded-xl bg-[#f7efe4] p-3 text-[#b85e15]">{icon}</div>
      </CardContent>
    </Card>
  );
}

export function RentalPropertyDetail({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const propertyQuery = useGetPropertyById(propertyId);
  const roomsQuery = useGetRooms({
    page: 1,
    pageSize: 100,
    property_id: propertyId,
    sortField: "created_at",
    sortOrder: "asc",
  });
  const buildingsQuery = useGetBuildings({
    page: 1,
    pageSize: 100,
    property_id: propertyId,
    sortField: "name",
    sortOrder: "asc",
  });
  const deletePropertyMutation = useDeleteProperty({
    mutation: {
      onSuccess: async () => {
        queryClient.removeQueries({
          queryKey: [`/api/v1/properties/${propertyId}`],
          exact: true,
        });
        await invalidateRentalPropertyData(queryClient);
        toast.success("Đã chuyển vào mục đã xóa. Danh sách nơi cho thuê đã được cập nhật.");
        router.push("/properties");
      },
      onError: (error: unknown) =>
        toast.apiError(error, "Không thể chuyển nơi cho thuê vào mục đã xóa"),
    },
  });

  if (propertyQuery.isLoading || roomsQuery.isLoading || buildingsQuery.isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center" aria-label="Đang tải tài sản">
        <Spinner />
      </div>
    );
  }

  const property = propertyQuery.data?.data;
  if (!property || propertyQuery.isError || roomsQuery.isError || buildingsQuery.isError) {
    return (
      <Card>
        <CardContent className="pt-5 text-sm text-red-700">
          Không tải được thông tin tài sản.
        </CardContent>
      </Card>
    );
  }

  const rooms = roomsQuery.data?.data?.rows ?? [];
  const buildings = buildingsQuery.data?.data?.rows ?? [];
  const totalRooms = roomsQuery.data?.data?.count ?? rooms.length;
  const totalBuildings = buildingsQuery.data?.data?.count ?? buildings.length;
  const experience = rentalExperienceFor(property.property_type, totalRooms, totalBuildings);
  const vacantRooms = rooms.filter((room) => room.status === "VACANT").length;
  const occupiedRooms = rooms.filter((room) => room.status === "OCCUPIED").length;
  const maintenanceRooms = rooms.filter((room) => room.status === "MAINTENANCE").length;
  const address = [property.address_line, property.ward, property.district, property.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: "Tài sản cho thuê", href: "/properties" }, { label: property.name }]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/properties"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" />
            Tài sản cho thuê
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{rentalExperienceLabel(experience)}</Badge>
            <Badge variant={property.status === "ACTIVE" ? "success" : "secondary"}>
              {propertyStatus[property.status] ?? property.status}
            </Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {property.name}
          </h1>
          <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            {address}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="danger"
            leftIcon={<Trash2 className="size-4" />}
            onClick={() => setDeleteOpen(true)}
          >
            Xóa nơi cho thuê
          </Button>
          <Link href={`/properties/${propertyId}/edit`}>
            <Button variant="outline" leftIcon={<Edit className="size-4" />}>
              Chỉnh sửa tài sản
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={experience === "WHOLE_HOUSE" ? "Đơn vị cho thuê" : "Tổng số phòng"}
          value={experience === "WHOLE_HOUSE" ? (totalRooms ? 1 : 0) : totalRooms}
          icon={<DoorOpen className="size-5" />}
        />
        <StatCard label="Đang thuê" value={occupiedRooms} icon={<Home className="size-5" />} />
        <StatCard
          label="Còn trống"
          value={vacantRooms}
          icon={<DoorOpen className="size-5" />}
        />
        <StatCard
          label="Đang bảo trì"
          value={maintenanceRooms}
          icon={<Wrench className="size-5" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin chung</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-slate-500">Loại tài sản</p>
            <p className="mt-1 font-medium text-slate-900">
              {propertyTypeLabel(property.property_type)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Mã tài sản</p>
            <p className="mt-1 font-mono font-medium text-slate-900">{property.code}</p>
          </div>
          <div>
            <p className="text-slate-500">Cấu trúc cho thuê</p>
            <p className="mt-1 font-medium text-slate-900">
              {experience === "WHOLE_HOUSE"
                ? "Một căn nhà"
                : property.property_type === "MINI_APARTMENT"
                  ? `${buildings[0]?.floor_count ?? "Chưa rõ"} tầng`
                  : "Một dãy tầng trệt"}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Mô hình quản lý</p>
            <p className="mt-1 font-medium text-slate-900">
              {rentalExperienceLabel(experience)}
            </p>
          </div>
        </CardContent>
      </Card>

      {experience === "WHOLE_HOUSE" ? (
        <WholeHouseSection propertyId={propertyId} room={rooms[0]} />
      ) : (
        <RoomRentalSection
          propertyId={propertyId}
          propertyType={property.property_type}
          buildings={buildings}
          rooms={rooms}
        />
      )}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        variant="delete"
        title="Xóa nơi cho thuê"
        description={`“${property.name}” sẽ được chuyển vào Mục đã xóa. Bạn có thể khôi phục lại sau.`}
        confirmLabel="Chuyển vào mục đã xóa"
        isLoading={deletePropertyMutation.isPending}
        onConfirm={() => deletePropertyMutation.mutate({ id: propertyId })}
      />
    </div>
  );
}

function WholeHouseSection({
  propertyId,
  room,
}: {
  propertyId: string;
  room: RoomResponseData | undefined;
}) {
  return (
    <Card>
      <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Thông tin cho thuê nguyên căn</CardTitle>
          <p className="mt-1 text-sm text-slate-500">
            Nhà được quản lý như một đơn vị cho thuê duy nhất.
          </p>
        </div>
        <Link
          href={
            room
              ? `/rooms/${room.id}/edit?propertyId=${propertyId}`
              : `/properties/${propertyId}/rooms/create`
          }
        >
          <Button
            variant={room ? "outline" : "primary"}
            leftIcon={room ? <Edit className="size-4" /> : <Plus className="size-4" />}
          >
            {room ? "Chỉnh sửa thông tin cho thuê" : "Thiết lập thông tin cho thuê"}
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {room ? (
          <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-slate-500">Diện tích</p>
              <p className="mt-1 font-medium">
                {room.area_m2
                  ? `${decimalNumber.format(Number(room.area_m2))} m²`
                  : "Chưa nhập"}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Sức chứa tối đa</p>
              <p className="mt-1 font-medium">{room.capacity} người</p>
            </div>
            <div>
              <p className="text-slate-500">Giá thuê tháng</p>
              <p className="mt-1 font-medium">{currency.format(Number(room.monthly_rent))}</p>
            </div>
            <div>
              <p className="text-slate-500">Trạng thái</p>
              <p className="mt-1 font-medium">{roomStatus[room.status] ?? room.status}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            Tài sản chưa có thông tin giá thuê, diện tích và sức chứa. Hãy thiết lập đơn vị cho
            thuê nguyên căn trước khi tạo tin hoặc hợp đồng.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RoomRentalSection({
  propertyId,
  propertyType,
  buildings,
  rooms,
}: {
  propertyId: string;
  propertyType: PropertyType;
  buildings: BuildingResponseData[];
  rooms: RoomResponseData[];
}) {
  const roomsByFloor = new Map<number, RoomResponseData[]>();
  for (const room of rooms) {
    const floor = room.floor ?? 1;
    const floorRooms = roomsByFloor.get(floor) ?? [];
    floorRooms.push(room);
    roomsByFloor.set(floor, floorRooms);
  }
  for (const floorRooms of roomsByFloor.values()) floorRooms.sort(compareRooms);
  const floors = [...roomsByFloor.entries()].sort(([left], [right]) => left - right);
  const isMultiFloor = propertyType === "MINI_APARTMENT";
  const invalidate = useInvalidate();
  const [roomToDelete, setRoomToDelete] = useState<RoomResponseData | null>(null);
  const deleteMutation = useDeleteRoom({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa phòng thành công");
        await invalidate.resource("rooms", roomToDelete?.id);
        setRoomToDelete(null);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể xóa phòng"),
    },
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{isMultiFloor ? "Tòa nhà nhiều tầng" : "Dãy trọ một tầng"}</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {isMultiFloor
                ? "Phòng được sắp xếp theo từng tầng để dễ theo dõi."
                : "Các phòng nằm trong cùng một dãy ở tầng trệt."}
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-sm">
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            <Building2 className="size-4 text-[#b85e15]" />
            {buildings[0]?.name ?? (isMultiFloor ? "Tòa chính" : "Dãy trọ")}
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            {isMultiFloor ? `${buildings[0]?.floor_count ?? floors.length} tầng` : "1 tầng"}
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            {rooms.length} phòng
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{isMultiFloor ? "Phòng theo từng tầng" : "Danh sách phòng"}</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Bấm vào một phòng để xem hoặc chỉnh sửa thông tin cho thuê.
            </p>
          </div>
          <Link
            href={`/properties/${propertyId}/rooms/create${buildings[0]?.id ? `?buildingId=${buildings[0].id}` : ""}`}
          >
            <Button size="sm" leftIcon={<Plus className="size-4" />}>
              Thêm phòng
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {rooms.length ? (
            <div className="space-y-5">
              {floors.map(([floor, floorRooms]) => (
                <section key={floor} aria-labelledby={`floor-${floor}`}>
                  {isMultiFloor ? (
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <h3
                        id={`floor-${floor}`}
                        className="text-sm font-semibold text-slate-900"
                      >
                        Tầng {decimalNumber.format(floor)} · {floorRooms.length} phòng
                      </h3>
                      <Link
                        href={`/properties/${propertyId}/rooms/create?buildingId=${buildings[0]?.id ?? ""}&floor=${floor}`}
                        className="text-sm font-medium text-[#9a4b11] hover:underline"
                      >
                        Thêm phòng tầng này
                      </Link>
                    </div>
                  ) : null}
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {floorRooms.map((room) => (
                      <div
                        key={room.id}
                        className="group relative flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition focus-within:bg-[#fffaf4] hover:bg-[#fffaf4]"
                      >
                        <Link
                          href={`/rooms/${room.id}?propertyId=${propertyId}`}
                          aria-label={`Xem toàn bộ thông tin ${room.name}`}
                          className="absolute inset-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#123b70]"
                        >
                          <span className="sr-only">Xem toàn bộ thông tin {room.name}</span>
                        </Link>
                        <div className="pointer-events-none min-w-0">
                          <p className="font-medium text-slate-950 group-hover:text-[#9a4b11]">
                            {room.name}
                          </p>
                          <p className="font-mono text-xs text-slate-500">{room.code}</p>
                        </div>
                        <div className="pointer-events-none flex flex-wrap items-center gap-4 text-sm">
                          <span className="text-slate-500">
                            {room.area_m2
                              ? `${decimalNumber.format(Number(room.area_m2))} m²`
                              : "Chưa có diện tích"}
                          </span>
                          <span>{currency.format(Number(room.monthly_rent))}</span>
                          <span className="text-slate-500">{room.capacity} người</span>
                          <Badge variant={room.status === "VACANT" ? "success" : "secondary"}>
                            {roomStatus[room.status] ?? room.status}
                          </Badge>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label={`Xóa ${room.name}`}
                            className="pointer-events-auto relative z-10"
                            onClick={() => setRoomToDelete(room)}
                          >
                            <Trash2 className="size-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              Chưa có phòng. Hãy thêm phòng đầu tiên cho nơi cho thuê này.
            </p>
          )}
        </CardContent>
      </Card>
      <ConfirmDialog
        open={Boolean(roomToDelete)}
        onOpenChange={(open) => {
          if (!open) setRoomToDelete(null);
        }}
        variant="delete"
        title="Xóa phòng"
        description={`Bạn có chắc muốn xóa “${roomToDelete?.name ?? ""}”? Phòng có dữ liệu đang sử dụng có thể không xóa được.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (roomToDelete) deleteMutation.mutate({ id: roomToDelete.id });
        }}
      />
    </div>
  );
}
