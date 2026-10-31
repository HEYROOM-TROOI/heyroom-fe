"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { BedDouble, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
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
  const t = useTranslations("rooms");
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
        toast.success(t("beds.list.deleteSuccess"));
        await invalidate.resource("beds");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, t("beds.list.deleteError")),
    },
  });
  const beds = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <DataTablePage
        title={t("beds.list.title")}
        description={t("beds.list.description")}
        icon={<BedDouble className="h-4 w-4" />}
        actions={
          <Link href="/beds/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              {t("beds.list.createAction")}
            </Button>
          </Link>
        }
        filters={
          <div className="flex flex-wrap gap-3">
            <Input
              className="w-64"
              placeholder={t("beds.list.searchPlaceholder")}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
            <Select
              options={[
                { value: "", label: t("beds.list.allRooms") },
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
        emptyTitle={t("beds.list.emptyTitle")}
        emptyDescription={t("beds.list.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">{t("beds.list.loadError")}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("beds.list.columnName")}</TableHead>
                <TableHead>{t("beds.list.columnCode")}</TableHead>
                <TableHead>{t("beds.list.columnRoom")}</TableHead>
                <TableHead>{t("beds.list.columnStatus")}</TableHead>
                <TableHead className="text-right">{t("beds.list.columnActions")}</TableHead>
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
                      {t(`beds.status.${bed.status}`)}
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
                          {t("common.view")}
                        </Button>
                      </Link>
                      <Link href={`/beds/${bed.id}/edit`}>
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
                          setDeleting({ id: bed.id, name: bed.name });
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
        title={t("beds.list.deleteTitle")}
        description={t("beds.list.deleteDescription", { name: deleting?.name ?? "" })}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
