"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  DoorOpen,
  Edit,
  Home,
  MapPin,
  Plus,
  Wrench,
} from "lucide-react";
import { useGetBuildings } from "@/api/endpoints/building";
import { useGetPropertyById } from "@/api/endpoints/property";
import { useGetRooms } from "@/api/endpoints/room";
import type { BuildingResponseData, RoomResponseData } from "@/api/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import {
  propertyTypeLabel,
  rentalExperienceFor,
  rentalExperienceLabel,
} from "@/lib/rental-property";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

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
        <Link href={`/properties/${propertyId}/edit`}>
          <Button variant="outline" leftIcon={<Edit className="size-4" />}>
            Chỉnh sửa tài sản
          </Button>
        </Link>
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
            <p className="text-slate-500">Dãy / tòa</p>
            <p className="mt-1 font-medium text-slate-900">{totalBuildings}</p>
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
        <RoomRentalSection propertyId={propertyId} buildings={buildings} rooms={rooms} />
      )}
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
          href={room ? `/rooms/${room.id}/edit` : `/rooms/create?property_id=${propertyId}`}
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
                {room.area_m2 ? `${room.area_m2} m²` : "Chưa nhập"}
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
  buildings,
  rooms,
}: {
  propertyId: string;
  buildings: BuildingResponseData[];
  rooms: RoomResponseData[];
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Dãy / tòa</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Không bắt buộc nếu khu trọ chỉ có một dãy.
            </p>
          </div>
          <Link href={`/buildings/create?property_id=${propertyId}`}>
            <Button variant="outline" size="sm" leftIcon={<Plus className="size-4" />}>
              Thêm dãy / tòa
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {buildings.length ? (
            buildings.map((building) => (
              <Link
                key={building.id}
                href={`/buildings/${building.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-[#b85e15] hover:bg-[#fffaf4]"
              >
                <div className="flex items-center gap-3">
                  <Building2 className="size-5 text-[#b85e15]" />
                  <div>
                    <p className="font-medium text-slate-900">{building.name}</p>
                    <p className="text-xs text-slate-500">
                      {building.floor_count
                        ? `${building.floor_count} tầng`
                        : "Chưa nhập số tầng"}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-500">{building.code}</span>
              </Link>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              Chưa chia dãy hoặc tòa. Phòng vẫn có thể được tạo trực tiếp trong tài sản này.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Danh sách phòng</CardTitle>
            <p className="mt-1 text-sm text-slate-500">Mỗi phòng là một đơn vị cho thuê.</p>
          </div>
          <Link href={`/rooms/create?property_id=${propertyId}`}>
            <Button size="sm" leftIcon={<Plus className="size-4" />}>
              Thêm phòng
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {rooms.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-3 py-3 font-medium">Phòng</th>
                    <th className="px-3 py-3 font-medium">Giá thuê</th>
                    <th className="px-3 py-3 font-medium">Sức chứa</th>
                    <th className="px-3 py-3 font-medium">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <Link
                          href={`/rooms/${room.id}`}
                          className="font-medium text-slate-950 hover:text-[#b85e15]"
                        >
                          {room.name}
                        </Link>
                        <p className="font-mono text-xs text-slate-500">{room.code}</p>
                      </td>
                      <td className="px-3 py-3">
                        {currency.format(Number(room.monthly_rent))}
                      </td>
                      <td className="px-3 py-3">{room.capacity} người</td>
                      <td className="px-3 py-3">
                        <Badge variant={room.status === "VACANT" ? "success" : "secondary"}>
                          {roomStatus[room.status] ?? room.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              Chưa có phòng. Bạn có thể bắt đầu bằng một phòng hoặc thiết lập dãy/tòa trước.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
