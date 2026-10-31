"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Pencil, Trash2, Tag } from "lucide-react";
import { useTranslations } from "next-intl";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { useGetIncidentTypes, useDeleteIncidentType } from "@/api/endpoints/incident-types";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { useFormat } from "@/lib/i18n/use-format";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { IncidentTypeCreateDialog } from "./_components/IncidentTypeCreateDialog";
import { IncidentTypeEditDialog } from "./_components/IncidentTypeEditDialog";
import { IncidentTypeDetailDialog } from "./_components/IncidentTypeDetailDialog";

export default function IncidentTypesPage() {
  const t = useTranslations("operations");
  const fmt = useFormat();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const filters = useMemo(() => {
    if (!debouncedSearch) return "deleted_at==null";
    return `deleted_at==null,name@=${debouncedSearch}`;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetIncidentTypes(
    {
      page,
      pageSize: 20,
      filters,
      sortOrder: "desc",
      sortField: "created_at",
    },
    {
      query: {
        staleTime: 5 * 60 * 1000,
      },
    },
  );

  const deleteIncidentTypeMutation = useDeleteIncidentType({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(t("incidentTypes.list.deleteSuccess"));
        invalidate.removeDetail("incidentTypes", vars.id);
        await invalidate.resource("incidentTypes");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("incidentTypes.list.deleteError"));
      },
    },
  });

  const handleDelete = (id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteIncidentTypeMutation.mutateAsync({ id: deletingItem.id });
    } catch (error: unknown) {
      toast.apiError(error, t("incidentTypes.list.deleteError"));
    } finally {
      setConfirmOpen(false);
      setDeletingItem(null);
    }
  };

  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  return (
    <>
      <DataTablePage
        title={t("incidentTypes.list.title")}
        description={t("incidentTypes.list.description")}
        icon={<Tag className="h-4 w-4" />}
        stats={[{ label: t("incidentTypes.list.statUnit"), value: total }]}
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsCreateDialogOpen(true)}
          >
            {t("incidentTypes.list.addButton")}
          </Button>
        }
        filters={
          <Input
            placeholder={t("incidentTypes.list.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftElement={<Search className="h-4 w-4" />}
            className="w-72"
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && (data?.data?.rows?.length ?? 0) === 0}
        emptyTitle={t("incidentTypes.list.emptyTitle")}
        emptyDescription={t("incidentTypes.list.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("incidentTypes.list.colName")}</TableHead>
              <TableHead>{t("incidentTypes.list.colDescription")}</TableHead>
              <TableHead>{t("incidentTypes.list.colCreatedAt")}</TableHead>
              <TableHead className="text-right">
                {t("incidentTypes.list.colActions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data?.rows?.map((type) => (
              <TableRow key={type.id}>
                <TableCell
                  className="cursor-pointer font-medium hover:text-blue-600"
                  onClick={() => setViewingId(type.id)}
                >
                  {type.name}
                </TableCell>
                <TableCell className="text-gray-600">{type.description || "-"}</TableCell>
                <TableCell className="text-gray-600">{fmt.date(type.created_at)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingId(type.id)}
                      leftIcon={<Pencil className="h-4 w-4" />}
                    >
                      {t("incidentTypes.list.edit")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(type.id, type.name)}
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      loading={deleteIncidentTypeMutation.isPending}
                    >
                      {t("incidentTypes.list.delete")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className="border-t border-gray-200 px-4 py-3">
            <Pagination meta={{ page, pageSize, total, totalPages }} onPageChange={setPage} />
          </div>
        )}
      </DataTablePage>

      <IncidentTypeCreateDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />

      {editingId && (
        <IncidentTypeEditDialog
          incidentTypeId={editingId}
          open={!!editingId}
          onOpenChange={(open) => !open && setEditingId(null)}
        />
      )}

      {viewingId && (
        <IncidentTypeDetailDialog
          incidentTypeId={viewingId}
          open={!!viewingId}
          onOpenChange={(open) => !open && setViewingId(null)}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title={t("incidentTypes.list.deleteTitle")}
        description={t("incidentTypes.list.deleteDescription", {
          name: deletingItem?.name ?? "",
        })}
        isLoading={deleteIncidentTypeMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
