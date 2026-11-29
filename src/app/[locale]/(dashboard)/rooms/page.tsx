"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { DoorOpen, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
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
import { useFormat } from "@/lib/i18n/use-format";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROOM_STATUSES = new Set(["VACANT", "RESERVED", "OCCUPIED", "MAINTENANCE"]);

export default function RoomsPage() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const propertyParam = searchParams.get("property_id");
  const initial = {
    status: statusParam && ROOM_STATUSES.has(statusParam) ? statusParam : "",
    propertyId: propertyParam && UUID_RE.test(propertyParam) ? propertyParam : "",
  };
  return <RoomsPageInner key={searchParams.toString()} initial={initial} />;
}

function RoomsPageInner({ initial }: { initial: { status: string; propertyId: string } }) {
  const t = useTranslations("rooms");
  const fmt = useFormat();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(initial.status);
  const [propertyId, setPropertyId] = useState(initial.propertyId);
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
  // BE ignores a `status` query param on GET /rooms, so status rides inside
  // the `filters` string alongside search (BE splits on ",", `==` operator).
  const filters = useMemo(() => {
    const value = [
      debouncedSearch && `name|code@=${debouncedSearch}`,
      status && `status==${status}`,
    ]
      .filter(Boolean)
      .join(",");
    return value || undefined;
  }, [debouncedSearch, status]);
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
        toast.success(t("rooms.list.deleteSuccess"));
        await invalidate.resource("rooms");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, t("rooms.list.deleteError")),
    },
  });
  const rooms = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <DataTablePage
        title={t("rooms.list.title")}
        description={t("rooms.list.description")}
        icon={<DoorOpen className="h-4 w-4" />}
        actions={
          <Link href="/rooms/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              {t("rooms.list.createAction")}
            </Button>
          </Link>
        }
        filters={
          <div className="flex flex-wrap gap-3">
            <Input
              className="w-64"
              placeholder={t("rooms.list.searchPlaceholder")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <Select
              options={[
                { value: "", label: t("rooms.list.allProperties") },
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
                { value: "", label: t("rooms.list.allBuildings") },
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
            <Select
              options={[
                { value: "", label: t("rooms.list.allStatuses") },
                { value: "VACANT", label: t("rooms.status.VACANT") },
                { value: "RESERVED", label: t("rooms.status.RESERVED") },
                { value: "OCCUPIED", label: t("rooms.status.OCCUPIED") },
                { value: "MAINTENANCE", label: t("rooms.status.MAINTENANCE") },
              ]}
              value={status}
              onValueChangeSync={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && rooms.length === 0}
        emptyTitle={t("rooms.list.emptyTitle")}
        emptyDescription={t("rooms.list.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">{t("rooms.list.loadError")}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("rooms.list.columnName")}</TableHead>
                <TableHead>{t("rooms.list.columnCode")}</TableHead>
                <TableHead>{t("rooms.list.columnCapacity")}</TableHead>
                <TableHead>{t("rooms.list.columnOccupancy")}</TableHead>
                <TableHead>{t("rooms.list.columnStatus")}</TableHead>
                <TableHead className="text-right">{t("rooms.list.columnActions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rooms.map((room) => (
                <TableRow key={room.id}>
                  <TableCell className="font-medium">{room.name}</TableCell>
                  <TableCell className="font-mono text-sm">{room.code}</TableCell>
                  <TableCell>{fmt.number(room.capacity)}</TableCell>
                  <TableCell>
                    {room.occupancy
                      ? `${fmt.number(room.occupancy.occupied_beds)}/${fmt.number(room.capacity)}`
                      : "-"}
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
                      {t(`rooms.status.${room.status}`)}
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
                          {t("common.view")}
                        </Button>
                      </Link>
                      <Link href={`/rooms/${room.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Edit className="h-4 w-4" />}
                        >
                          {t("common.edit")}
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
                        {t("common.delete")}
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
        title={t("rooms.list.deleteTitle")}
        description={t("rooms.list.deleteDescription", { name: deleting?.name ?? "" })}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
