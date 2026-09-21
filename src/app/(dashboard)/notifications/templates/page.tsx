"use client";

import { useState, useMemo } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TemplateCard } from "./_components/TemplateCard";
import { TemplateFormDialog } from "./_components/TemplateFormDialog";
import {
  useGetNotificationTemplates,
  useDeleteNotificationTemplate,
} from "@/api/endpoints/notification-templates";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import type { NotificationTemplate } from "@/api/models";

export default function NotificationTemplatesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<NotificationTemplate | null>(null);

  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const filters = useMemo(() => {
    if (!debouncedSearch) return undefined;
    return `name|code@=${debouncedSearch}`;
  }, [debouncedSearch]);

  const { data, isLoading } = useGetNotificationTemplates({
    page,
    pageSize: 20,
    sortOrder: "desc",
    sortField: "created_at",
    filters,
  });

  const deleteMutation = useDeleteNotificationTemplate({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa mẫu thông báo thành công");
        invalidate.removeDetail("notificationTemplates", vars.id);
        await invalidate.resource("notificationTemplates");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa mẫu thông báo");
      },
    },
  });

  const templates = data?.data?.rows || [];
  const total = data?.data?.count || 0;
  const pageSize = data?.data?.pageSize || 20;
  const totalPages = pageSize ? Math.ceil(total / pageSize) : 1;

  const handleEdit = (t: NotificationTemplate) => {
    setEditingTemplate(t);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditingTemplate(null);
    setFormOpen(true);
  };

  const handleDuplicate = (t: NotificationTemplate) => {
    setEditingTemplate({ ...t, id: "", code: "" });
    setFormOpen(true);
  };

  const handleDelete = (t: NotificationTemplate) => {
    setDeletingItem(t);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteMutation.mutate({ id: deletingItem.id });
    setConfirmOpen(false);
    setDeletingItem(null);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingTemplate(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Mẫu thông báo"
        description="Quản lý các mẫu nội dung dùng lại nhanh khi gửi thông báo"
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleCreate}>
            Tạo mẫu mới
          </Button>
        }
      />

      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Tìm kiếm theo tên hoặc mã..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          {search ? "Không tìm thấy mẫu thông báo nào" : "Chưa có mẫu thông báo nào"}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Trước
          </Button>
          <span className="text-sm text-gray-600">
            Trang {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Sau
          </Button>
        </div>
      )}

      <TemplateFormDialog
        open={formOpen}
        onOpenChange={handleCloseForm}
        initialData={editingTemplate ?? undefined}
        onSuccess={() => setPage(1)}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa mẫu thông báo"
        description={`Bạn có chắc chắn muốn xóa mẫu "${deletingItem?.name}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
