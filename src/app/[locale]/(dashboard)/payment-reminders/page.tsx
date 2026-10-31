"use client";

import { useState, useMemo, useCallback } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Plus, Bell } from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PolicyTable } from "./_components/PolicyTable";
import { reminderTypeOptions, statusOptions } from "./_mockup";
import {
  useGetDebtReminderPolicies,
  useDeleteDebtReminderPolicy,
} from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { useDebounce } from "@/lib/hooks/use-debounce";

export default function PaymentRemindersPage() {
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.reminders");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [reminderTypeFilter, setReminderTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ id: string; name: string } | null>(null);
  const debouncedSearch = useDebounce(search, 500);
  const invalidate = useInvalidate();

  const filters = useMemo(() => {
    const parts: string[] = [];
    if (debouncedSearch) parts.push(`name@=${debouncedSearch}`);
    if (reminderTypeFilter) parts.push(`reminder_type==${reminderTypeFilter}`);
    if (statusFilter) parts.push(`status==${statusFilter}`);
    return parts.join(",");
  }, [debouncedSearch, reminderTypeFilter, statusFilter]);

  const { data, isLoading } = useGetDebtReminderPolicies({
    page,
    pageSize: 20,
    filters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const deleteMutation = useDeleteDebtReminderPolicy({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success(tToast("deletedToast"));
        invalidate.removeDetail("debtReminderPolicies", vars.id);
        await invalidate.resource("debtReminderPolicies");
      },
      onError: (error: unknown) => {
        toast.apiError(error, tToast("deleteErrorToast"));
      },
    },
  });

  const handleDelete = useCallback((id: string, name: string) => {
    setDeletingItem({ id, name });
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync({ id: deletingItem.id });
    } catch (error: unknown) {
      toast.apiError(error, tToast("deleteErrorToast"));
    } finally {
      setConfirmOpen(false);
      setDeletingItem(null);
    }
  }, [deletingItem, deleteMutation, tToast]);

  const policies = useMemo(() => {
    return data?.data?.rows ?? [];
  }, [data]);

  const totalCount = data?.data?.count ?? 0;
  const totalPages = data?.data?.pageSize ? Math.ceil(totalCount / data.data.pageSize) : 1;

  const activeCount = useMemo(() => {
    return data?.data?.rows?.filter((p) => p.status === "ACTIVE").length ?? 0;
  }, [data]);

  const stats = useMemo(
    () => [
      { label: t("reminders.statPolicies"), value: totalCount },
      { label: t("reminders.statActive"), value: activeCount },
    ],
    [t, totalCount, activeCount],
  );

  return (
    <>
      <DataTablePage
        title={t("reminders.title")}
        description={t("reminders.desc")}
        icon={<Bell className="h-4 w-4" />}
        stats={stats}
        actions={
          <Link href="/payment-reminders/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>{t("reminders.addCta")}</Button>
          </Link>
        }
        filters={
          <div className="flex flex-wrap items-center gap-3">
            <Input
              placeholder={t("reminders.searchPlaceholder")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-72"
            />
            <Select
              options={reminderTypeOptions(t)}
              value={reminderTypeFilter}
              onChange={(e) => {
                setReminderTypeFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            />
            <Select
              options={statusOptions(t)}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-48"
            />
          </div>
        }
        isLoading={isLoading}
        isEmpty={!isLoading && policies.length === 0}
        emptyTitle={t("reminders.emptyTitle")}
        emptyDescription={t("reminders.emptyDescription")}
      >
        <PolicyTable
          policies={policies}
          page={page}
          totalPages={totalPages}
          total={totalCount}
          onPageChange={setPage}
          onDelete={handleDelete}
          isDeleting={deleteMutation.isPending}
        />
      </DataTablePage>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title={t("reminders.deleteTitle")}
        description={t("reminders.deleteConfirm", { name: deletingItem?.name ?? "" })}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
