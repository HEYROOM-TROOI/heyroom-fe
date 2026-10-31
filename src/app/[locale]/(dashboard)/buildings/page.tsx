"use client";

import { useMemo, useState } from "react";
import { Building2, Edit, Eye, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDeleteBuilding, useGetBuildings } from "@/api/endpoints/building";
import { Link } from "@/i18n/navigation";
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

type BuildingStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export default function BuildingsPage() {
  const t = useTranslations("properties.buildings");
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
        toast.success(t("list.deleteSuccess"));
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
        title={t("list.title")}
        description={t("list.description")}
        icon={<Building2 className="h-4 w-4" />}
        actions={
          <Link href="/buildings/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>{t("list.createLink")}</Button>
          </Link>
        }
        filters={
          <Input
            className="w-72"
            placeholder={t("list.searchPlaceholder")}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && buildings.length === 0}
        emptyTitle={t("list.emptyTitle")}
        emptyDescription={t("list.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">{t("list.loadError")}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("list.columnName")}</TableHead>
                <TableHead>{t("list.columnCode")}</TableHead>
                <TableHead>{t("list.columnProperty")}</TableHead>
                <TableHead>{t("list.columnStatus")}</TableHead>
                <TableHead className="text-right">{t("list.columnActions")}</TableHead>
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
                      {t(`status.${building.status as BuildingStatus}`)}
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
                          {t("list.view")}
                        </Button>
                      </Link>
                      <Link href={`/buildings/${building.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Edit className="h-4 w-4" />}
                        >
                          {t("list.edit")}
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
                        {t("list.delete")}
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
        title={t("list.deleteTitle")}
        description={t("list.deleteDescription", { name: deleting?.name ?? "" })}
        cancelLabel={t("cancel")}
        isLoading={mutation.isPending}
        onConfirm={() => {
          if (deleting) mutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
