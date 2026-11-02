"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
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
import { useAuthStore } from "@/lib/stores";
import type { NotificationTemplate } from "@/api/models";

export default function NotificationTemplatesPage() {
  const t = useTranslations("notifications");
  // Task 45 §4.1: templates are SYSTEM templates — Admin manages them;
  // Owner/Staff get a read-only catalogue to reference in campaigns.
  const canManage = useAuthStore(
    (state) =>
      state.user?.primaryRole === "admin" || Boolean(state.user?.roles?.includes("admin")),
  );
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<NotificationTemplate | null>(null);

  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const { data, isLoading } = useGetNotificationTemplates({
    page,
    pageSize: 20,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const deleteMutation = useDeleteNotificationTemplate({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(t("templates.deleteSuccessToast"));
        invalidate.removeDetail("notificationTemplates", vars.templateId);
        await invalidate.resource("notificationTemplates");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("templates.deleteApiError"));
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
    deleteMutation.mutate({ templateId: deletingItem.id });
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
        title={t("templates.title")}
        description={t("templates.description")}
        actions={
          canManage ? (
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={handleCreate}>
              {t("templates.createAction")}
            </Button>
          ) : undefined
        }
      />

      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder={t("templates.searchPlaceholder")}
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
          {search ? t("templates.emptySearch") : t("templates.empty")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onEdit={canManage ? handleEdit : undefined}
              onDelete={canManage ? handleDelete : undefined}
              onDuplicate={canManage ? handleDuplicate : undefined}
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
            {t("templates.prev")}
          </Button>
          <span className="text-sm text-gray-600">
            {t("templates.pageInfo", { page, totalPages })}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            {t("templates.next")}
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
        title={t("templates.deleteTitle")}
        description={t("templates.deleteConfirm", { name: deletingItem?.name ?? "" })}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
