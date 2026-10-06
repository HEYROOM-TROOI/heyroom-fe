"use client";

import { useState, useMemo } from "react";
import { Plus, Edit, Trash2, Eye, FileText } from "lucide-react";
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
        toast.success("Xóa loại hợp đồng thành công");
        invalidate.removeDetail("contractTypes", vars.id);
        await invalidate.resource("contractTypes");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa loại hợp đồng");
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
        title="Loại hợp đồng"
        description="Danh mục mẫu/loại dùng khi lập hợp đồng mới. Đây không phải danh sách hợp đồng đã ký; sửa danh mục không thay đổi bản hợp đồng và tệp đã lưu."
        icon={<FileText className="h-4 w-4" />}
        actions={
          canCreate ? (
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setIsCreateOpen(true)}
            >
              Thêm loại hợp đồng
            </Button>
          ) : undefined
        }
        filters={
          <Input
            placeholder="Tìm kiếm theo mã, tên tiếng Việt, tiếng Anh..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && contractTypes.length === 0}
        emptyTitle="Chưa có loại hợp đồng nào"
        emptyDescription="Nhấn 'Thêm loại hợp đồng' để bắt đầu phân loại hợp đồng."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã</TableHead>
              <TableHead>Tên tiếng Việt</TableHead>
              <TableHead>Tên tiếng Anh</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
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
                        Xem
                      </Button>
                    )}
                    {canManageType(type.owner_id) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Edit className="h-4 w-4" />}
                        onClick={() => handleEdit(type.id)}
                      >
                        Sửa
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      onClick={() => handleDelete(type.id, type.code)}
                    >
                      Xóa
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
        title="Xóa loại hợp đồng"
        description={`Bạn có chắc chắn muốn xóa loại hợp đồng "${deletingItem?.code}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteContractTypeMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
