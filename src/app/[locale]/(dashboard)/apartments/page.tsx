"use client";

import { useState, useMemo, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Plus, Edit, Trash2, Eye, Home } from "lucide-react";
import { Link } from "@/i18n/navigation";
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
import { useGetApartments, useDeleteApartment } from "@/api/endpoints/apartments";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function ApartmentsPage() {
  const t = useTranslations("rooms");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [buildingFilter, setBuildingFilter] = useState("");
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

  const filters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];

    if (debouncedSearch) parts.push(`name|code@=${debouncedSearch}`);
    if (buildingFilter) parts.push(`building_id==${buildingFilter}`);

    return parts.length > 0 ? parts.join(",") : undefined;
  }, [debouncedSearch, buildingFilter]);

  const { data, isLoading } = useGetApartments({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const deleteApartmentMutation = useDeleteApartment({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(t("apartments.list.deleteSuccess"));
        invalidate.removeDetail("apartments", vars.id);
        await invalidate.resource("apartments");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("apartments.list.deleteError"));
      },
    },
  });

  const handleDelete = useCallback((id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deletingItem) return;
    deleteApartmentMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  }, [deletingItem, deleteApartmentMutation]);

  const apartments = data?.data?.rows || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  const buildingOptions = useMemo(
    () => [
      { value: "", label: t("apartments.list.allBuildings") },
      ...(buildingsData?.data?.rows || []).map((building) => ({
        value: building.id,
        label: `${building.name} (${building.code})`,
      })),
    ],
    [buildingsData, t],
  );

  return (
    <>
      <DataTablePage
        title={t("apartments.list.title")}
        description={t("apartments.list.description")}
        icon={<Home className="h-4 w-4" />}
        actions={
          <Link href="/apartments/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>
              {t("apartments.list.createAction")}
            </Button>
          </Link>
        }
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder={t("apartments.list.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
            <select
              value={buildingFilter}
              onChange={(e) => setBuildingFilter(e.target.value)}
              className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring h-10 w-48 rounded-md border px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {buildingOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && apartments.length === 0}
        emptyTitle={t("apartments.list.emptyTitle")}
        emptyDescription={t("apartments.list.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("apartments.list.columnName")}</TableHead>
              <TableHead>{t("apartments.list.columnCode")}</TableHead>
              <TableHead>{t("apartments.list.columnFloor")}</TableHead>
              <TableHead>{t("apartments.list.columnStatus")}</TableHead>
              <TableHead className="text-right">
                {t("apartments.list.columnActions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apartments.map((apartment) => (
              <TableRow key={apartment.id}>
                <TableCell className="font-medium">{apartment.name}</TableCell>
                <TableCell className="font-mono text-sm">{apartment.code}</TableCell>
                <TableCell>{apartment.floor || "-"}</TableCell>
                <TableCell>
                  <Badge variant={apartment.status === "active" ? "success" : "secondary"}>
                    {t(`apartments.status.${apartment.status}`)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link href={`/apartments/${apartment.id}`}>
                      <Button variant="ghost" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                        {t("common.view")}
                      </Button>
                    </Link>
                    <Link href={`/apartments/${apartment.id}/edit`}>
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
                      onClick={() => handleDelete(apartment.id, apartment.name)}
                    >
                      {t("common.delete")}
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
        title={t("apartments.list.deleteTitle")}
        description={t("apartments.list.deleteDescription", {
          name: deletingItem?.name ?? "",
        })}
        isLoading={deleteApartmentMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
