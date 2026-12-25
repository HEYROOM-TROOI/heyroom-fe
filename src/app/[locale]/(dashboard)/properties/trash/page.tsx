"use client";

import { useState } from "react";
import { ArrowLeft, RotateCcw, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Property } from "@/api/models";
import { Link } from "@/i18n/navigation";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useFormat } from "@/lib/i18n/use-format";
import {
  usePermanentlyDeleteProperty,
  usePropertyTrash,
  useRestoreProperty,
} from "@/lib/api/property-trash";
import { toast } from "@/lib/utils/toast";

export default function PropertyTrashPage() {
  const t = useTranslations("properties.properties");
  // Admins only look: the API lets nobody but the landlord change their homes.
  const readOnly = useWorkspaceRole() === "admin";
  const fmt = useFormat();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [restoreTarget, setRestoreTarget] = useState<Property | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const debouncedSearch = useDebounce(search, 350);
  const trashQuery = usePropertyTrash(page, 20, debouncedSearch);
  const restoreMutation = useRestoreProperty();
  const permanentDeleteMutation = usePermanentlyDeleteProperty();
  const properties = trashQuery.data?.data.rows ?? [];
  const total = trashQuery.data?.data.count ?? 0;
  const pageSize = trashQuery.data?.data.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <DataTablePage
        title={t("trash.title")}
        description={t("trash.description")}
        icon={<Trash2 className="size-4" />}
        breadcrumbs={[
          { label: t("list.title"), href: "/properties" },
          { label: t("trash.title") },
        ]}
        actions={
          <Link href="/properties">
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              {t("common.backToList")}
            </Button>
          </Link>
        }
        filters={
          <Input
            containerClassName="w-full sm:w-80"
            placeholder={t("common.searchPlaceholder")}
            leftElement={<Search className="size-4" />}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        }
        isLoading={trashQuery.isLoading}
        isEmpty={!trashQuery.isLoading && !trashQuery.isError && properties.length === 0}
        emptyTitle={t("trash.emptyTitle")}
        emptyDescription={t("trash.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {trashQuery.isError ? (
          <div className="p-6 text-sm text-red-700">{t("trash.loadError")}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {properties.map((property) => (
              <div
                key={property.id}
                className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-semibold text-slate-950">{property.name}</p>
                    <Badge variant="info">
                      {t(`labels.propertyType.${property.property_type}`)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {property.address_line}, {property.city}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {t("trash.deletedAt", {
                      date: property.deleted_at
                        ? fmt.dateTime(new Date(property.deleted_at))
                        : "—",
                    })}
                  </p>
                </div>
                {readOnly ? null : (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<RotateCcw className="size-4" />}
                      onClick={() => setRestoreTarget(property)}
                    >
                      {t("trash.restore")}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<Trash2 className="size-4" />}
                      onClick={() => setDeleteTarget(property)}
                    >
                      {t("trash.deleteForever")}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DataTablePage>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        onOpenChange={(open) => {
          if (!open) setRestoreTarget(null);
        }}
        variant="info"
        title={t("trash.restoreTitle")}
        description={t("trash.restoreDescription", { name: restoreTarget?.name ?? "" })}
        confirmLabel={t("trash.restore")}
        cancelLabel={t("common.cancel")}
        isLoading={restoreMutation.isPending}
        onConfirm={() => {
          if (!restoreTarget) return;
          restoreMutation.mutate(restoreTarget.id, {
            onSuccess: () => {
              toast.success(t("trash.restoreSuccess"));
              setRestoreTarget(null);
            },
            onError: (error) => toast.apiError(error, "Không thể khôi phục nơi cho thuê"),
          });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        variant="delete"
        title={t("trash.deleteTitle")}
        description={t("trash.deleteDescription", { name: deleteTarget?.name ?? "" })}
        confirmLabel={t("trash.deleteForever")}
        cancelLabel={t("common.cancel")}
        isLoading={permanentDeleteMutation.isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          permanentDeleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => {
              toast.success(t("trash.deleteSuccess"));
              setDeleteTarget(null);
            },
            onError: (error) => toast.apiError(error, "Không thể xóa vĩnh viễn"),
          });
        }}
      />
    </>
  );
}
