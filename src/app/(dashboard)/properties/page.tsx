"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Edit, Eye, Home, Plus, Trash2 } from "lucide-react";
import { useDeleteProperty, useGetProperties } from "@/api/endpoints/property";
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

const statusLabel: Record<string, string> = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Tạm dừng",
  ARCHIVED: "Lưu trữ",
};

export default function PropertiesPage() {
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
  const { data, isLoading, isError } = useGetProperties({
    page,
    pageSize: 20,
    filters,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const deleteMutation = useDeleteProperty({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa tài sản thành công");
        await invalidate.resource("property");
        setDeleting(null);
      },
      onError: (error: unknown) => toast.apiError(error, "Không thể xóa tài sản"),
    },
  });
  const properties = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <DataTablePage
        title="Tài sản"
        description="Quản lý cơ sở cho thuê. Dãy trọ nhà trệt có thể tạo phòng trực tiếp; tòa nhà chỉ cần khi cơ sở có nhiều block hoặc tầng."
        icon={<Home className="h-4 w-4" />}
        actions={
          <Link href="/properties/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm tài sản</Button>
          </Link>
        }
        filters={
          <Input
            className="w-72"
            placeholder="Tìm theo tên hoặc mã..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        }
        isLoading={isLoading}
        isEmpty={!isLoading && !isError && properties.length === 0}
        emptyTitle="Chưa có tài sản"
        emptyDescription="Tạo cơ sở trước, sau đó khai báo phòng cho thuê nguyên phòng và sức chứa tối đa người ở."
        pagination={
          totalPages > 1
            ? { page, pageSize, total, totalPages, onPageChange: setPage }
            : undefined
        }
      >
        {isError ? (
          <div className="text-destructive p-6 text-sm">Không tải được danh sách tài sản.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Mã</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Địa chỉ</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {properties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell className="font-medium">{property.name}</TableCell>
                  <TableCell className="font-mono text-sm">{property.code}</TableCell>
                  <TableCell>{property.property_type.replaceAll("_", " ")}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {property.address_line}, {property.city}
                  </TableCell>
                  <TableCell>
                    <Badge variant={property.status === "ACTIVE" ? "success" : "secondary"}>
                      {statusLabel[property.status] ?? property.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/properties/${property.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-4 w-4" />}
                        >
                          Xem
                        </Button>
                      </Link>
                      <Link href={`/properties/${property.id}/edit`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Edit className="h-4 w-4" />}
                        >
                          Sửa
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 className="h-4 w-4" />}
                        onClick={() => {
                          setDeleting({ id: property.id, name: property.name });
                          setConfirmOpen(true);
                        }}
                      >
                        Xóa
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
        title="Xóa tài sản"
        description={`Bạn có chắc muốn xóa tài sản "${deleting?.name ?? ""}"?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleting) deleteMutation.mutate({ id: deleting.id });
        }}
      />
    </>
  );
}
