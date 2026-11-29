"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bookmark,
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
import { useFormat } from "@/lib/i18n/use-format";
import { useInvalidate } from "@/lib/query";
import { invalidateRentalPropertyData } from "@/lib/api/property-trash";
import { canMutateProperty } from "@/lib/auth/property-access";
import { rentalExperienceFor } from "@/lib/rental-property";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";

type PropertyStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
type RoomStatus = "VACANT" | "RESERVED" | "OCCUPIED" | "MAINTENANCE";

function compareRooms(left: RoomResponseData, right: RoomResponseData, locale: string) {
  return `${left.name} ${left.code}`.localeCompare(`${right.name} ${right.code}`, locale, {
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
  const t = useTranslations("properties.properties");
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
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
        toast.success(t("detail.deleteSuccess"));
        router.push("/properties");
      },
      onError: (error: unknown) =>
        toast.apiError(error, "Không thể chuyển nơi cho thuê vào mục đã xóa"),
    },
  });

  if (propertyQuery.isLoading || roomsQuery.isLoading || buildingsQuery.isLoading) {
    return (
      <div
        className="flex min-h-64 items-center justify-center"
        aria-label={t("detail.loadingAria")}
      >
        <Spinner />
      </div>
    );
  }

  const property = propertyQuery.data?.data;
  if (!property || propertyQuery.isError || roomsQuery.isError || buildingsQuery.isError) {
    return (
      <Card>
        <CardContent className="pt-5 text-sm text-red-700">
          {t("detail.loadError")}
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
  const reservedRooms = rooms.filter((room) => room.status === "RESERVED").length;
  const maintenanceRooms = rooms.filter((room) => room.status === "MAINTENANCE").length;
  const address = [property.address_line, property.ward, property.district, property.city]
    .filter(Boolean)
    .join(", ");
  const canManageProperty = canMutateProperty(user, property);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: t("list.title"), href: "/properties" }, { label: property.name }]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/properties"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" />
            {t("list.title")}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{t(`labels.experience.${experience}`)}</Badge>
            <Badge variant={property.status === "ACTIVE" ? "success" : "secondary"}>
              {t(`detail.propertyStatus.${property.status as PropertyStatus}`)}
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
        {canManageProperty ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              leftIcon={<Trash2 className="size-4" />}
              onClick={() => setDeleteOpen(true)}
            >
              {t("detail.deleteButton")}
            </Button>
            <Link href={`/properties/${propertyId}/edit`}>
              <Button variant="outline" leftIcon={<Edit className="size-4" />}>
                {t("detail.editButton")}
              </Button>
            </Link>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label={
            experience === "WHOLE_HOUSE"
              ? t("detail.statRentalUnit")
              : t("detail.statTotalRooms")
          }
          value={experience === "WHOLE_HOUSE" ? (totalRooms ? 1 : 0) : totalRooms}
          icon={<DoorOpen className="size-5" />}
        />
        <StatCard
          label={t("detail.statOccupied")}
          value={occupiedRooms}
          icon={<Home className="size-5" />}
        />
        <StatCard
          label={t("detail.statVacant")}
          value={vacantRooms}
          icon={<DoorOpen className="size-5" />}
        />
        <StatCard
          label={t("labels.roomStatus.RESERVED")}
          value={reservedRooms}
          icon={<Bookmark className="size-5" />}
        />
        <StatCard
          label={t("detail.statMaintenance")}
          value={maintenanceRooms}
          icon={<Wrench className="size-5" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("detail.generalInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-slate-500">{t("common.typeLabel")}</p>
            <p className="mt-1 font-medium text-slate-900">
              {t(`labels.propertyType.${property.property_type}`)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">{t("detail.codeLabel")}</p>
            <p className="mt-1 font-mono font-medium text-slate-900">{property.code}</p>
          </div>
          <div>
            <p className="text-slate-500">{t("detail.structureLabel")}</p>
            <p className="mt-1 font-medium text-slate-900">
              {experience === "WHOLE_HOUSE"
                ? t("detail.structureWholeHouse")
                : property.property_type === "MINI_APARTMENT"
                  ? t("detail.structureFloors", {
                      count: buildings[0]?.floor_count ?? t("detail.structureFloorUnknown"),
                    })
                  : t("detail.structureRowHouse")}
            </p>
          </div>
          <div>
            <p className="text-slate-500">{t("detail.modelLabel")}</p>
            <p className="mt-1 font-medium text-slate-900">
              {t(`labels.experience.${experience}`)}
            </p>
          </div>
        </CardContent>
      </Card>

      {experience === "WHOLE_HOUSE" ? (
        <WholeHouseSection
          propertyId={propertyId}
          room={rooms[0]}
          canManage={canManageProperty}
        />
      ) : (
        <RoomRentalSection
          propertyId={propertyId}
          propertyType={property.property_type}
          buildings={buildings}
          rooms={rooms}
          canManage={canManageProperty}
        />
      )}
      {canManageProperty ? (
        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          variant="delete"
          title={t("detail.deleteTitle")}
          description={t("detail.deleteDescription", { name: property.name })}
          confirmLabel={t("detail.deleteConfirm")}
          cancelLabel={t("common.cancel")}
          isLoading={deletePropertyMutation.isPending}
          onConfirm={() => deletePropertyMutation.mutate({ id: propertyId })}
        />
      ) : null}
    </div>
  );
}

function WholeHouseSection({
  propertyId,
  room,
  canManage,
}: {
  propertyId: string;
  room: RoomResponseData | undefined;
  canManage: boolean;
}) {
  const t = useTranslations("properties.properties");
  const fmt = useFormat();
  return (
    <Card>
      <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>{t("detail.wholeHouseTitle")}</CardTitle>
          <p className="mt-1 text-sm text-slate-500">{t("detail.wholeHouseNote")}</p>
        </div>
        {canManage ? (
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
              {room ? t("detail.editRentalInfo") : t("detail.setupRentalInfo")}
            </Button>
          </Link>
        ) : null}
      </CardHeader>
      <CardContent>
        {room ? (
          <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-slate-500">{t("detail.areaLabel")}</p>
              <p className="mt-1 font-medium">
                {room.area_m2
                  ? `${fmt.number(Number(room.area_m2))} m²`
                  : t("detail.notProvided")}
              </p>
            </div>
            <div>
              <p className="text-slate-500">{t("detail.capacityLabel")}</p>
              <p className="mt-1 font-medium">
                {t("detail.capacityPeople", { count: room.capacity })}
              </p>
            </div>
            <div>
              <p className="text-slate-500">{t("detail.rentLabel")}</p>
              <p className="mt-1 font-medium">{fmt.vnd(Number(room.monthly_rent))}</p>
            </div>
            <div>
              <p className="text-slate-500">{t("common.statusLabel")}</p>
              <p className="mt-1 font-medium">
                {t(`labels.roomStatus.${room.status as RoomStatus}`)}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            {t("detail.wholeHouseEmpty")}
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
  canManage,
}: {
  propertyId: string;
  propertyType: PropertyType;
  buildings: BuildingResponseData[];
  rooms: RoomResponseData[];
  canManage: boolean;
}) {
  const t = useTranslations("properties.properties");
  const locale = useLocale();
  const fmt = useFormat();
  const roomsByFloor = new Map<number, RoomResponseData[]>();
  for (const room of rooms) {
    const floor = room.floor ?? 1;
    const floorRooms = roomsByFloor.get(floor) ?? [];
    floorRooms.push(room);
    roomsByFloor.set(floor, floorRooms);
  }
  for (const floorRooms of roomsByFloor.values()) {
    floorRooms.sort((left, right) => compareRooms(left, right, locale));
  }
  const floors = [...roomsByFloor.entries()].sort(([left], [right]) => left - right);
  const isMultiFloor = propertyType === "MINI_APARTMENT";
  const invalidate = useInvalidate();
  const [roomToDelete, setRoomToDelete] = useState<RoomResponseData | null>(null);
  const deleteMutation = useDeleteRoom({
    mutation: {
      onSuccess: async () => {
        toast.success(t("detail.deleteRoomSuccess"));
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
            <CardTitle>
              {t(`labels.propertyType.${isMultiFloor ? "MINI_APARTMENT" : "DORM"}`)}
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {isMultiFloor
                ? t("detail.sectionNoteMultiFloor")
                : t("detail.sectionNoteRowHouse")}
            </p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-sm">
          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            <Building2 className="size-4 text-[#b85e15]" />
            {buildings[0]?.name ??
              (isMultiFloor
                ? t("detail.buildingFallbackMultiFloor")
                : t("detail.buildingFallbackRowHouse"))}
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            {isMultiFloor
              ? t("detail.structureFloors", {
                  count: buildings[0]?.floor_count ?? floors.length,
                })
              : t("detail.oneFloor")}
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
            {t("detail.roomsCount", { count: rooms.length })}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>
              {isMultiFloor ? t("detail.roomsTitleMultiFloor") : t("detail.roomsTitleFlat")}
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">{t("detail.roomsHint")}</p>
          </div>
          {canManage ? (
            <Link
              href={`/properties/${propertyId}/rooms/create${buildings[0]?.id ? `?buildingId=${buildings[0].id}` : ""}`}
            >
              <Button size="sm" leftIcon={<Plus className="size-4" />}>
                {t("detail.addRoom")}
              </Button>
            </Link>
          ) : null}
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
                        {t("detail.floorSection", {
                          floor: fmt.number(floor),
                          count: floorRooms.length,
                        })}
                      </h3>
                      {canManage ? (
                        <Link
                          href={`/properties/${propertyId}/rooms/create?buildingId=${buildings[0]?.id ?? ""}&floor=${floor}`}
                          className="text-sm font-medium text-[#9a4b11] hover:underline"
                        >
                          {t("detail.addRoomToFloor")}
                        </Link>
                      ) : null}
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
                          aria-label={t("detail.viewRoomAria", { name: room.name })}
                          className="absolute inset-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#123b70]"
                        >
                          <span className="sr-only">
                            {t("detail.viewRoomAria", { name: room.name })}
                          </span>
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
                              ? `${fmt.number(Number(room.area_m2))} m²`
                              : t("detail.noArea")}
                          </span>
                          <span>{fmt.vnd(Number(room.monthly_rent))}</span>
                          <span className="text-slate-500">
                            {t("detail.capacityPeople", { count: room.capacity })}
                          </span>
                          <Badge variant={room.status === "VACANT" ? "success" : "secondary"}>
                            {t(`labels.roomStatus.${room.status as RoomStatus}`)}
                          </Badge>
                          {canManage ? (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              aria-label={t("detail.deleteRoomAria", { name: room.name })}
                              className="pointer-events-auto relative z-10"
                              onClick={() => setRoomToDelete(room)}
                            >
                              <Trash2 className="size-4 text-red-600" />
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              {t("detail.roomsEmpty")}
            </p>
          )}
        </CardContent>
      </Card>
      {canManage ? (
        <ConfirmDialog
          open={Boolean(roomToDelete)}
          onOpenChange={(open) => {
            if (!open) setRoomToDelete(null);
          }}
          variant="delete"
          title={t("detail.deleteRoomTitle")}
          description={t("detail.deleteRoomDescription", { name: roomToDelete?.name ?? "" })}
          cancelLabel={t("common.cancel")}
          isLoading={deleteMutation.isPending}
          onConfirm={() => {
            if (roomToDelete) deleteMutation.mutate({ id: roomToDelete.id });
          }}
        />
      ) : null}
    </div>
  );
}
