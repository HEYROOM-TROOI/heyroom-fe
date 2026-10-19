"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Home, MapPin, Plus, Trash2 } from "lucide-react";
import { useGetProperties } from "@/api/endpoints/property";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { propertyTypeLabel } from "@/lib/rental-property";

const statusLabel: Record<string, string> = {
  ACTIVE: "Hoạt động",
  INACTIVE: "Tạm dừng",
  ARCHIVED: "Lưu trữ",
};

export default function PropertiesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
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
  const properties = data?.data?.rows ?? [];
  const total = data?.data?.count ?? 0;
  const pageSize = data?.data?.pageSize ?? 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <DataTablePage
      title="Tài sản cho thuê"
      description="Quản lý nhà cho thuê nguyên căn, dãy trọ và khu phòng trong cùng một danh mục."
      icon={<Home className="h-4 w-4" />}
      breadcrumbs={[{ label: "Tài sản cho thuê" }]}
      actions={
        <>
          <Link href="/properties/trash">
            <Button variant="outline" leftIcon={<Trash2 className="size-4" />}>
              Mục đã xóa
            </Button>
          </Link>
          <Link href="/properties/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm nơi cho thuê</Button>
          </Link>
        </>
      }
      filters={
        <Input
          containerClassName="w-full sm:w-72"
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
      emptyDescription="Tạo nhà cho thuê hoặc khu trọ đầu tiên để bắt đầu quản lý phòng, người thuê và hợp đồng."
      pagination={
        totalPages > 1
          ? { page, pageSize, total, totalPages, onPageChange: setPage }
          : undefined
      }
    >
      {isError ? (
        <div className="text-destructive p-6 text-sm">Không tải được danh sách tài sản.</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/properties/${property.id}`}
              className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#fffaf4] sm:px-6"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-slate-950 group-hover:text-[#9a4b11]">
                    {property.name}
                  </p>
                  <Badge variant={property.status === "ACTIVE" ? "success" : "secondary"}>
                    {statusLabel[property.status] ?? property.status}
                  </Badge>
                  <Badge variant="info">{propertyTypeLabel(property.property_type)}</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-slate-500">
                  <MapPin className="size-3.5 shrink-0" />
                  {property.address_line}, {property.city}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#b85e15]" />
            </Link>
          ))}
        </div>
      )}
    </DataTablePage>
  );
}
