"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Search, Trash2 } from "lucide-react";
import type { Property } from "@/api/models";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  usePermanentlyDeleteProperty,
  usePropertyTrash,
  useRestoreProperty,
} from "@/lib/api/property-trash";
import { propertyTypeLabel } from "@/lib/rental-property";
import { toast } from "@/lib/utils/toast";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function PropertyTrashPage() {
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
        title="Mục đã xóa"
        description="Nơi cho thuê đã xóa được giữ ở đây để bạn có thể khôi phục khi cần."
        icon={<Trash2 className="size-4" />}
        breadcrumbs={[
          { label: "Tài sản cho thuê", href: "/properties" },
          { label: "Mục đã xóa" },
        ]}
        actions={
          <Link href="/properties">
            <Button variant="outline" leftIcon={<ArrowLeft className="size-4" />}>
              Quay lại danh sách
            </Button>
          </Link>
        }
        filters={
          <Input
            containerClassName="w-full sm:w-80"
            placeholder="Tìm theo tên hoặc mã..."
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
        emptyTitle="Chưa có nơi cho thuê đã xóa"
        emptyDescription="Khi bạn xóa một nhà cho thuê, dãy trọ hoặc tòa nhà, mục đó sẽ xuất hiện tại đây."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {trashQuery.isError ? (
          <div className="p-6 text-sm text-red-700">Không tải được danh sách đã xóa.</div>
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
                    <Badge variant="info">{propertyTypeLabel(property.property_type)}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {property.address_line}, {property.city}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Đã xóa:{" "}
                    {property.deleted_at
                      ? dateFormatter.format(new Date(property.deleted_at))
                      : "—"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<RotateCcw className="size-4" />}
                    onClick={() => setRestoreTarget(property)}
                  >
                    Khôi phục
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<Trash2 className="size-4" />}
                    onClick={() => setDeleteTarget(property)}
                  >
                    Xóa vĩnh viễn
                  </Button>
                </div>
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
        title="Khôi phục nơi cho thuê"
        description={`Khôi phục “${restoreTarget?.name ?? ""}” về danh sách đang quản lý?`}
        confirmLabel="Khôi phục"
        isLoading={restoreMutation.isPending}
        onConfirm={() => {
          if (!restoreTarget) return;
          restoreMutation.mutate(restoreTarget.id, {
            onSuccess: () => {
              toast.success("Đã khôi phục nơi cho thuê. Danh sách tài sản đã được cập nhật.");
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
        title="Xóa vĩnh viễn"
        description={`“${deleteTarget?.name ?? ""}” cùng cấu trúc phòng bên trong sẽ bị xóa và không thể khôi phục. Bạn chỉ có thể thực hiện khi không còn người thuê và mọi hợp đồng đã kết thúc hoặc được hủy. Hóa đơn hay dữ liệu liên quan khác vẫn có thể khiến hệ thống từ chối xóa.`}
        confirmLabel="Xóa vĩnh viễn"
        isLoading={permanentDeleteMutation.isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          permanentDeleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => {
              toast.success("Đã xóa vĩnh viễn. Mục đã xóa đã được cập nhật.");
              setDeleteTarget(null);
            },
            onError: (error) => toast.apiError(error, "Không thể xóa vĩnh viễn"),
          });
        }}
      />
    </>
  );
}
