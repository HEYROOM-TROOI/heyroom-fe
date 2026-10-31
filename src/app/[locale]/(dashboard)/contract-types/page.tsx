"use client";

import { useState, useMemo } from "react";
import { Plus, Edit, Trash2, Eye, FileText } from "lucide-react";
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
import { useGetContractTypes, useDeleteContractType } from "@/api/endpoints/contract-types";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ContractTypeCreateDialog } from "./_components/ContractTypeCreateDialog";
import { ContractTypeEditDialog } from "./_components/ContractTypeEditDialog";
import { ContractTypeDetailDialog } from "./_components/ContractTypeDetailDialog";
import { useAuthStore } from "@/lib/stores";

export default function ContractTypesPage() {
  const t = useTranslations("contracts");
  const user = useAuthStore((state) => state.user);
  const roles = user?.roles ?? (user?.role ? [user.role] : []);
  const isAdmin = roles.includes("admin");
  const canCreate = isAdmin || roles.includes("owner");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; code: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const filters = useMemo(() => {
    if (!debouncedSearch) return undefined;
    return `code@=${debouncedSearch}||name_vi@=${debouncedSearch}||name_en@=${debouncedSearch}`;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetContractTypes(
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

  const deleteContractTypeMutation = useDeleteContractType({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(t("contractTypes.page.deleteSuccess"));
        invalidate.removeDetail("contractTypes", vars.id);
        await invalidate.resource("contractTypes");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("contractTypes.page.deleteError"));
      },
    },
  });

  const handleDelete = (id: string, code: string) => {
    setDeletingItem({ id, code });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteContractTypeMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  };

  const handleViewDetail = (id: string) => {
    setSelectedType(id);
    setIsEditMode(false);
  };

  const handleEdit = (id: string) => {
    setSelectedType(id);
    setIsEditMode(true);
  };

  const handleCloseDialog = () => {
    setSelectedType(null);
    setIsEditMode(false);
  };

  const contractTypes = data?.data?.rows || [];
  const canManageType = (ownerId: string | null | undefined) =>
    isAdmin || (roles.includes("owner") && ownerId === user?.id);
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  return (
    <>
      <DataTablePage
        title={t("contractTypes.page.title")}
        description={t("contractTypes.page.description")}
        icon={<FileText className="h-4 w-4" />}
        actions={
          canCreate ? (
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setIsCreateOpen(true)}
            >
              {t("contractTypes.page.add")}
            </Button>
          ) : undefined
        }
        filters={
          <Input
            placeholder={t("contractTypes.page.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && contractTypes.length === 0}
        emptyTitle={t("contractTypes.page.emptyTitle")}
        emptyDescription={t("contractTypes.page.emptyDescription")}
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("contractTypes.page.columns.code")}</TableHead>
              <TableHead>{t("contractTypes.page.columns.nameVi")}</TableHead>
              <TableHead>{t("contractTypes.page.columns.nameEn")}</TableHead>
              <TableHead>{t("contractTypes.page.columns.description")}</TableHead>
              <TableHead className="text-right">
                {t("contractTypes.page.columns.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contractTypes.map((type) => (
              <TableRow key={type.id}>
                <TableCell className="font-mono text-sm">{type.code}</TableCell>
                <TableCell className="font-medium">{type.name_vi}</TableCell>
                <TableCell className="text-gray-600">{type.name_en}</TableCell>
                <TableCell className="text-sm text-gray-500">
                  {type.description || "-"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {canManageType(type.owner_id) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Eye className="h-4 w-4" />}
                        onClick={() => handleViewDetail(type.id)}
                      >
                        {t("contractTypes.page.view")}
                      </Button>
                    )}
                    {canManageType(type.owner_id) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Edit className="h-4 w-4" />}
                        onClick={() => handleEdit(type.id)}
                      >
                        {t("contractTypes.page.edit")}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      onClick={() => handleDelete(type.id, type.code)}
                    >
                      {t("contractTypes.page.delete")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTablePage>

      {/* Dialogs */}
      {selectedType && !isEditMode && (
        <ContractTypeDetailDialog
          contractTypeId={selectedType}
          onClose={handleCloseDialog}
          canEdit={contractTypes.some(
            (type) => type.id === selectedType && canManageType(type.owner_id),
          )}
          onEdit={() => setIsEditMode(true)}
        />
      )}

      {selectedType && isEditMode && (
        <ContractTypeEditDialog contractTypeId={selectedType} onClose={handleCloseDialog} />
      )}

      <ContractTypeCreateDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title={t("contractTypes.page.confirmTitle")}
        description={t("contractTypes.page.confirmDescription", {
          code: deletingItem?.code ?? "",
        })}
        isLoading={deleteContractTypeMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
