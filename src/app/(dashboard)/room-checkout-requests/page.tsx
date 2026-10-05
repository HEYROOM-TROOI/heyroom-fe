"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DoorOpen } from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { useListRoomCheckoutRequests } from "@/api/endpoints/room-checkout-requests";
import type { RoomCheckoutRequestListResponseDataRowsItem } from "@/api/models";

const statusConfig: Record<
  string,
  { label: string; variant: "warning" | "success" | "danger" | "default" }
> = {
  pending: { label: "Đang xử lý", variant: "warning" },
  approved: { label: "Đã chấp nhận", variant: "success" },
  rejected: { label: "Đã từ chối", variant: "danger" },
};

const statusOptions = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "pending", label: "Đang xử lý" },
  { value: "approved", label: "Đã chấp nhận" },
  { value: "rejected", label: "Đã từ chối" },
];

export default function RoomCheckoutRequestsPage() {
  const pathname = usePathname();
  const isAdminWorkspace = pathname.startsWith("/admin/");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const limit = 20;

  const params = useMemo(
    () => ({
      page,
      limit,
      ...(statusFilter ? { status: statusFilter as "pending" | "approved" | "rejected" } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    }),
    [page, statusFilter, debouncedSearch],
  );

  const { data, isLoading } = useListRoomCheckoutRequests(params);

  const rows = data?.data?.rows ?? [];
  const totalPages = data?.data?.total_pages ?? 0;

  return (
    <DataTablePage
      title={isAdminWorkspace ? "Lịch sử yêu cầu Tenant trả phòng" : "Yêu cầu trả phòng"}
      description={
        isAdminWorkspace
          ? "Theo dõi yêu cầu rời phòng giữa Tenant và Owner trên toàn nền tảng. Yêu cầu Owner chấm dứt dịch vụ HeyRoom là quy trình riêng."
          : "Các yêu cầu rời phòng thuộc cơ sở bạn được cấp quyền; Owner xử lý bàn giao, công nợ và ngày kết thúc thuê."
      }
      icon={<DoorOpen className="h-5 w-5" />}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Tìm theo tên, email, SĐT, CCCD..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="sm:max-w-xs"
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={statusOptions}
            className="sm:max-w-[200px]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : rows.length === 0 ? (
        <div className="py-12 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Không có yêu cầu trả phòng nào
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  Cư dân
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  Email
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  SĐT
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  Ngày dự kiến
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  Trạng thái
                </th>
                <th
                  className="px-4 py-3 text-left font-medium"
                  style={{ color: "var(--text-muted)" }}
                >
                  Ngày tạo
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item: RoomCheckoutRequestListResponseDataRowsItem) => {
                const config = statusConfig[item.status] ?? {
                  label: item.status,
                  variant: "default" as const,
                };
                return (
                  <tr
                    key={item.id}
                    className="border-b transition-colors hover:bg-[var(--surface-subtle)]"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/room-checkout-requests/${item.id}`}
                        className="font-medium hover:underline"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {item.resident.full_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.resident.email}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.resident.phone}
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {item.requested_move_out_at
                        ? new Date(item.requested_move_out_at).toLocaleDateString("vi-VN")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </td>
                    <td className="px-4 py-3" style={{ color: "var(--text-muted)" }}>
                      {new Date(item.created_at).toLocaleDateString("vi-VN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Trang {page} / {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              Trước
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-50"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </DataTablePage>
  );
}
